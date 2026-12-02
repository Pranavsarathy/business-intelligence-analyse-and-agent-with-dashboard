import datetime
import logging
import os
import uuid
from typing import List
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.models.dataset import Dataset
from app.models.user import User
from app.services.data_service import data_service

logger = logging.getLogger("visualiq.demo_data")


def _random_dates(start_date: datetime.date, end_date: datetime.date, n: int, rng: np.random.Generator) -> List[datetime.date]:
    """Generate n random dates between start_date and end_date."""
    start_u = start_date.toordinal()
    end_u = end_date.toordinal()
    random_ordinals = rng.integers(start_u, end_u + 1, size=n)
    return [datetime.date.fromordinal(int(o)) for o in random_ordinals]


def seed_demo_data(db: Session) -> None:
    """
    Seed initial demo user and 3 rich analytical datasets:
    1. Sales Dataset (10,000 rows)
    2. Customer Dataset (2,000 rows)
    3. Products Dataset (500 rows)
    """
    logger.info("Checking demo data prerequisites...")

    # 1. Create or retrieve Demo User
    demo_email = "demo@visualiq.ai"
    demo_user = db.query(User).filter(User.email == demo_email).first()

    if not demo_user:
        demo_user = User(
            id=str(uuid.uuid4()),
            email=demo_email,
            password_hash=get_password_hash("demo1234"),
            full_name="VisualIQ Demo Analyst",
            role="admin",
            is_active=True,
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)
        logger.info(f"Created demo user: {demo_email}")
    else:
        logger.info(f"Demo user exists: {demo_email}")

    # Check if demo datasets already exist
    existing_datasets = db.query(Dataset).filter(Dataset.created_by == demo_user.id).all()
    if len(existing_datasets) >= 3:
        logger.info("Demo datasets already seeded in database.")
        # Re-register DuckDB tables if needed (in case container restarted with clean duckdb)
        for ds in existing_datasets:
            if ds.file_path and ds.duckdb_table_name:
                base_no_ext = os.path.splitext(ds.file_path)[0]
                parquet_path = f"{base_no_ext}.parquet"
                if not os.path.exists(parquet_path) and os.path.exists(ds.file_path):
                    try:
                        ext = os.path.splitext(ds.file_path)[1]
                        df = data_service.parse_file(ds.file_path, ext)
                        data_service.save_as_parquet(df, parquet_path)
                    except Exception as parse_err:
                        logger.warning(f"Could not convert {ds.file_path} to parquet: {parse_err}")
                if os.path.exists(parquet_path):
                    try:
                        data_service.register_in_duckdb(parquet_path, ds.duckdb_table_name)
                    except Exception as e:
                        logger.warning(f"Failed to re-register DuckDB table {ds.duckdb_table_name}: {e}")
        return

    # Deterministic Random Generator
    rng = np.random.default_rng(42)

    demo_dir = os.path.join(os.path.abspath(settings.UPLOAD_DIR), "demo")
    os.makedirs(demo_dir, exist_ok=True)

    # -------------------------------------------------------------
    # 2. Generate Products Dataset (500 rows)
    # -------------------------------------------------------------
    logger.info("Generating Products Dataset (500 rows)...")
    categories_spec = {
        "Technology": {
            "sub_categories": ["Accessories", "Copiers", "Machines", "Phones"],
            "brands": ["Apple", "Dell", "HP", "Logitech", "Cisco", "Samsung", "Sony", "Lenovo"],
            "price_range": (150.0, 2200.0),
        },
        "Furniture": {
            "sub_categories": ["Bookcases", "Chairs", "Furnishings", "Tables"],
            "brands": ["Herman Miller", "Steelcase", "IKEA", "Ashley", "HON", "Haworth"],
            "price_range": (80.0, 950.0),
        },
        "Office Supplies": {
            "sub_categories": ["Appliances", "Art", "Binders", "Envelopes", "Fasteners", "Labels", "Paper", "Storage", "Supplies"],
            "brands": ["3M", "Avery", "Fellowes", "Xerox", "Sharpie", "Bic", "Staples", "Post-it"],
            "price_range": (10.0, 140.0),
        },
    }

    products_data = []
    prod_id_counter = 1001

    category_names = list(categories_spec.keys())
    cat_weights = [0.35, 0.25, 0.40]

    for _ in range(500):
        cat = rng.choice(category_names, p=cat_weights)
        cat_info = categories_spec[cat]
        sub_cat = rng.choice(cat_info["sub_categories"])
        brand = rng.choice(cat_info["brands"])
        min_p, max_p = cat_info["price_range"]
        unit_price = round(float(rng.uniform(min_p, max_p)), 2)
        margin_pct = round(float(rng.uniform(22.0, 52.0)), 2)
        unit_cost = round(unit_price * (1 - (margin_pct / 100.0)), 2)
        stock_quantity = int(rng.integers(10, 750))
        is_active = bool(rng.choice([True, False], p=[0.94, 0.06]))

        prod_name = f"{brand} {sub_cat} Pro {rng.integers(100, 999)}"
        product_id = f"PROD-{prod_id_counter}"
        prod_id_counter += 1

        products_data.append({
            "product_id": product_id,
            "product_name": prod_name,
            "category": cat,
            "sub_category": sub_cat,
            "brand": brand,
            "unit_cost": unit_cost,
            "unit_price": unit_price,
            "margin_pct": margin_pct,
            "stock_quantity": stock_quantity,
            "is_active": is_active,
        })

    products_df = pd.DataFrame(products_data)
    prod_csv_path = os.path.join(demo_dir, "products_dataset.csv")
    prod_parquet_path = os.path.join(demo_dir, "products_dataset.parquet")
    products_df.to_csv(prod_csv_path, index=False)
    data_service.save_as_parquet(products_df, prod_parquet_path)
    data_service.register_in_duckdb(prod_parquet_path, "demo_products")

    prod_metadata = data_service.detect_column_types(products_df)
    prod_dataset = Dataset(
        id=str(uuid.uuid4()),
        name="Products & Inventory Catalog",
        description="Catalog of 500 merchandise items across Technology, Furniture, and Office Supplies with margins and stock levels.",
        source_type="file_upload",
        file_path=prod_csv_path,
        file_name="products_dataset.csv",
        file_size=os.path.getsize(prod_csv_path),
        mime_type="text/csv",
        row_count=len(products_df),
        column_count=len(products_df.columns),
        status="ready",
        columns_metadata=prod_metadata,
        duckdb_table_name="demo_products",
        created_by=demo_user.id,
    )
    db.add(prod_dataset)
    db.commit()

    # -------------------------------------------------------------
    # 3. Generate Customers Dataset (2,000 rows)
    # -------------------------------------------------------------
    logger.info("Generating Customers Dataset (2,000 rows)...")
    first_names = [
        "James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda",
        "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
        "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa",
        "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra", "Donald", "Ashley",
        "Steven", "Kimberly", "Paul", "Emily", "Andrew", "Donna", "Joshua", "Michelle",
    ]
    last_names = [
        "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
        "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
        "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson",
        "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker",
    ]

    geographic_hubs = [
        {"region": "East", "state": "New York", "city": "New York City"},
        {"region": "East", "state": "Massachusetts", "city": "Boston"},
        {"region": "East", "state": "Pennsylvania", "city": "Philadelphia"},
        {"region": "East", "state": "New Jersey", "city": "Newark"},
        {"region": "West", "state": "California", "city": "Los Angeles"},
        {"region": "West", "state": "California", "city": "San Francisco"},
        {"region": "West", "state": "Washington", "city": "Seattle"},
        {"region": "West", "state": "Oregon", "city": "Portland"},
        {"region": "Central", "state": "Illinois", "city": "Chicago"},
        {"region": "Central", "state": "Texas", "city": "Houston"},
        {"region": "Central", "state": "Texas", "city": "Dallas"},
        {"region": "Central", "state": "Michigan", "city": "Detroit"},
        {"region": "South", "state": "Georgia", "city": "Atlanta"},
        {"region": "South", "state": "Florida", "city": "Miami"},
        {"region": "South", "state": "North Carolina", "city": "Charlotte"},
        {"region": "South", "state": "Tennessee", "city": "Nashville"},
    ]

    segments = ["Consumer", "Corporate", "Home Office"]
    segment_weights = [0.52, 0.31, 0.17]

    cust_join_dates = _random_dates(
        datetime.date(2020, 1, 1),
        datetime.date(2024, 6, 30),
        2000,
        rng,
    )

    customers_data = []
    for i in range(2000):
        c_id = f"CUST-{10001 + i}"
        f_name = rng.choice(first_names)
        l_name = rng.choice(last_names)
        full_name = f"{f_name} {l_name}"
        email = f"{f_name.lower()}.{l_name.lower()}{rng.integers(10, 999)}@example.com"
        segment = rng.choice(segments, p=segment_weights)
        hub = rng.choice(geographic_hubs)
        join_d = cust_join_dates[i]
        total_orders = int(rng.integers(1, 45))
        lifetime_val = round(float(rng.gamma(shape=3.0, scale=800.0) + 120.0), 2)

        customers_data.append({
            "customer_id": c_id,
            "name": full_name,
            "email": email,
            "segment": segment,
            "join_date": str(join_d),
            "lifetime_value": lifetime_val,
            "total_orders": total_orders,
            "city": hub["city"],
            "state": hub["state"],
            "region": hub["region"],
        })

    customers_df = pd.DataFrame(customers_data)
    cust_csv_path = os.path.join(demo_dir, "customers_dataset.csv")
    cust_parquet_path = os.path.join(demo_dir, "customers_dataset.parquet")
    customers_df.to_csv(cust_csv_path, index=False)
    data_service.save_as_parquet(customers_df, cust_parquet_path)
    data_service.register_in_duckdb(cust_parquet_path, "demo_customers")

    cust_metadata = data_service.detect_column_types(customers_df)
    cust_dataset = Dataset(
        id=str(uuid.uuid4()),
        name="Customer 360 Profiles",
        description="2,000 corporate and retail accounts with geographic distribution, segments, lifetime value, and order history.",
        source_type="file_upload",
        file_path=cust_csv_path,
        file_name="customers_dataset.csv",
        file_size=os.path.getsize(cust_csv_path),
        mime_type="text/csv",
        row_count=len(customers_df),
        column_count=len(customers_df.columns),
        status="ready",
        columns_metadata=cust_metadata,
        duckdb_table_name="demo_customers",
        created_by=demo_user.id,
    )
    db.add(cust_dataset)
    db.commit()

    # -------------------------------------------------------------
    # 4. Generate Sales Dataset (10,000 rows)
    # -------------------------------------------------------------
    logger.info("Generating Sales Transactions Dataset (10,000 rows)...")

    order_dates = _random_dates(
        datetime.date(2023, 1, 1),
        datetime.date(2025, 12, 31),
        10000,
        rng,
    )

    discount_choices = [0.0, 0.05, 0.10, 0.15, 0.20, 0.30, 0.40]
    discount_probs = [0.45, 0.18, 0.15, 0.10, 0.07, 0.03, 0.02]

    # Pre-select indices from customers and products for realistic referential link
    cust_indices = rng.integers(0, len(customers_df), size=10000)
    prod_indices = rng.integers(0, len(products_df), size=10000)

    sales_data = []
    order_id_prefix = 100001

    for idx in range(10000):
        c_row = customers_df.iloc[cust_indices[idx]]
        p_row = products_df.iloc[prod_indices[idx]]

        o_date = order_dates[idx]
        ship_delay_days = int(rng.integers(1, 7))
        s_date = o_date + datetime.timedelta(days=ship_delay_days)

        qty = int(rng.integers(1, 16))
        unit_p = float(p_row["unit_price"])
        unit_c = float(p_row["unit_cost"])
        disc = float(rng.choice(discount_choices, p=discount_probs))

        rev = round(qty * unit_p * (1.0 - disc), 2)
        cost_val = round(qty * unit_c, 2)
        profit_val = round(rev - cost_val, 2)

        sales_data.append({
            "order_id": f"ORD-{order_id_prefix + idx}",
            "order_date": str(o_date),
            "ship_date": str(s_date),
            "customer_id": c_row["customer_id"],
            "customer_name": c_row["name"],
            "customer_segment": c_row["segment"],
            "city": c_row["city"],
            "state": c_row["state"],
            "region": c_row["region"],
            "country": "United States",
            "product_id": p_row["product_id"],
            "product_name": p_row["product_name"],
            "category": p_row["category"],
            "sub_category": p_row["sub_category"],
            "quantity": qty,
            "unit_price": unit_p,
            "discount": disc,
            "revenue": rev,
            "cost": cost_val,
            "profit": profit_val,
        })

    sales_df = pd.DataFrame(sales_data)
    sales_csv_path = os.path.join(demo_dir, "sales_dataset.csv")
    sales_parquet_path = os.path.join(demo_dir, "sales_dataset.parquet")
    sales_df.to_csv(sales_csv_path, index=False)
    data_service.save_as_parquet(sales_df, sales_parquet_path)
    data_service.register_in_duckdb(sales_parquet_path, "demo_sales")

    sales_metadata = data_service.detect_column_types(sales_df)
    sales_dataset = Dataset(
        id=str(uuid.uuid4()),
        name="Global Retail Sales",
        description="Comprehensive transactional sales history spanning 2023-2025 with 10,000 orders, SKU details, regional revenue, and profit margins.",
        source_type="file_upload",
        file_path=sales_csv_path,
        file_name="sales_dataset.csv",
        file_size=os.path.getsize(sales_csv_path),
        mime_type="text/csv",
        row_count=len(sales_df),
        column_count=len(sales_df.columns),
        status="ready",
        columns_metadata=sales_metadata,
        duckdb_table_name="demo_sales",
        created_by=demo_user.id,
    )
    db.add(sales_dataset)
    db.commit()

    logger.info("Demo data seeding completed successfully.")
