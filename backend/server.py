from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = MongoClient(MONGO_URL)
db = client.passbook_db
customers_collection = db.customers
banks_collection = db.banks

# Models
class Customer(BaseModel):
    fullName: str
    fsName: Optional[str] = ""
    cifId: Optional[str] = ""
    accountNumber: str
    aadharNumber: Optional[str] = ""
    mobile: Optional[str] = ""
    bankId: str
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None

class Bank(BaseModel):
    name: str
    code: str
    branch: str
    branchCode: str
    bcName: str
    bcCode: Optional[str] = ""
    ifscCode: str
    accountNumberLength: int
    cifIdLength: Optional[int] = None
    logoUrl: Optional[str] = ""
    additionalInfo: Optional[dict] = {}

# Initialize default banks
@app.on_event("startup")
async def startup_event():
    # Check if banks exist, if not create defaults
    if banks_collection.count_documents({}) == 0:
        default_banks = [
            {
                "name": "UBGB",
                "code": "UBGB",
                "branch": "B.KOTHI",
                "branchCode": "4690",
                "bcName": "PREMANAND PRABHAKAR",
                "bcCode": "K012000761",
                "ifscCode": "PUNB0MBGB06",
                "accountNumberLength": 16,
                "cifIdLength": 10,
                "additionalInfo": {
                    "ssa": "MULKIYA",
                    "balanceEnquiry": "9223008811"
                }
            },
            {
                "name": "INDUSIND",
                "code": "INDUSIND",
                "branch": "PURNEA",
                "branchCode": "C7:01",
                "bcName": "PREMANAND PRABHAKAR",
                "bcCode": "I0042997",
                "ifscCode": "INDB0000001",
                "accountNumberLength": 12,
                "cifIdLength": 8,
                "additionalInfo": {}
            }
        ]
        banks_collection.insert_many(default_banks)

# Health check
@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Passbook Generator API is running"}

# Bank APIs
@app.get("/api/banks")
async def get_banks():
    banks = list(banks_collection.find({}))
    for bank in banks:
        bank["_id"] = str(bank["_id"])
    return {"banks": banks}

@app.get("/api/banks/{bank_id}")
async def get_bank(bank_id: str):
    try:
        bank = banks_collection.find_one({"_id": ObjectId(bank_id)})
        if not bank:
            raise HTTPException(status_code=404, detail="Bank not found")
        bank["_id"] = str(bank["_id"])
        return bank
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/banks")
async def create_bank(bank: Bank):
    bank_dict = bank.dict()
    result = banks_collection.insert_one(bank_dict)
    bank_dict["_id"] = str(result.inserted_id)
    return {"message": "Bank created successfully", "bank": bank_dict}

@app.put("/api/banks/{bank_id}")
async def update_bank(bank_id: str, bank: Bank):
    try:
        bank_dict = bank.dict()
        result = banks_collection.update_one(
            {"_id": ObjectId(bank_id)},
            {"$set": bank_dict}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Bank not found")
        return {"message": "Bank updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/banks/{bank_id}")
async def delete_bank(bank_id: str):
    try:
        result = banks_collection.delete_one({"_id": ObjectId(bank_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Bank not found")
        return {"message": "Bank deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Customer APIs
@app.get("/api/customers")
async def get_customers(search: Optional[str] = None, bankId: Optional[str] = None, limit: int = 100, skip: int = 0):
    query = {}
    
    # Search filter
    if search:
        query["$or"] = [
            {"fullName": {"$regex": search, "$options": "i"}},
            {"accountNumber": {"$regex": search, "$options": "i"}},
            {"mobile": {"$regex": search, "$options": "i"}},
            {"aadharNumber": {"$regex": search, "$options": "i"}}
        ]
    
    # Bank filter
    if bankId:
        query["bankId"] = bankId
    
    customers = list(customers_collection.find(query).sort("createdAt", -1).skip(skip).limit(limit))
    total = customers_collection.count_documents(query)
    
    for customer in customers:
        customer["_id"] = str(customer["_id"])
        if customer.get("createdAt"):
            customer["createdAt"] = customer["createdAt"].isoformat()
        if customer.get("updatedAt"):
            customer["updatedAt"] = customer["updatedAt"].isoformat()
    
    return {"customers": customers, "total": total}

@app.get("/api/customers/{customer_id}")
async def get_customer(customer_id: str):
    try:
        customer = customers_collection.find_one({"_id": ObjectId(customer_id)})
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        customer["_id"] = str(customer["_id"])
        if customer.get("createdAt"):
            customer["createdAt"] = customer["createdAt"].isoformat()
        if customer.get("updatedAt"):
            customer["updatedAt"] = customer["updatedAt"].isoformat()
        return customer
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/customers")
async def create_customer(customer: Customer):
    # Check if account number already exists
    existing = customers_collection.find_one({"accountNumber": customer.accountNumber})
    if existing:
        raise HTTPException(status_code=400, detail="Account number already exists")
    
    customer_dict = customer.dict()
    customer_dict["createdAt"] = datetime.utcnow()
    customer_dict["updatedAt"] = datetime.utcnow()
    
    result = customers_collection.insert_one(customer_dict)
    customer_dict["_id"] = str(result.inserted_id)
    customer_dict["createdAt"] = customer_dict["createdAt"].isoformat()
    customer_dict["updatedAt"] = customer_dict["updatedAt"].isoformat()
    
    return {"message": "Customer created successfully", "customer": customer_dict}

@app.put("/api/customers/{customer_id}")
async def update_customer(customer_id: str, customer: Customer):
    try:
        customer_dict = customer.dict()
        customer_dict["updatedAt"] = datetime.utcnow()
        
        result = customers_collection.update_one(
            {"_id": ObjectId(customer_id)},
            {"$set": customer_dict}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Customer not found")
        
        return {"message": "Customer updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/customers/{customer_id}")
async def delete_customer(customer_id: str):
    try:
        result = customers_collection.delete_one({"_id": ObjectId(customer_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Customer not found")
        return {"message": "Customer deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Export customers
@app.get("/api/customers/export/all")
async def export_customers():
    customers = list(customers_collection.find({}).sort("createdAt", -1))
    for customer in customers:
        customer["_id"] = str(customer["_id"])
        if customer.get("createdAt"):
            customer["createdAt"] = customer["createdAt"].isoformat()
        if customer.get("updatedAt"):
            customer["updatedAt"] = customer["updatedAt"].isoformat()
    return {"customers": customers}

# Stats
@app.get("/api/stats")
async def get_stats():
    total_customers = customers_collection.count_documents({})
    total_banks = banks_collection.count_documents({})
    
    # Get today's customers
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_customers = customers_collection.count_documents({"createdAt": {"$gte": today_start}})
    
    return {
        "totalCustomers": total_customers,
        "totalBanks": total_banks,
        "todayCustomers": today_customers
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)