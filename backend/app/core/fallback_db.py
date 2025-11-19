"""
Fallback database implementation for when MongoDB is not available.
This provides a simple in-memory storage for development/testing.
"""

import asyncio
from datetime import datetime
from typing import Dict, List, Any, Optional
import logging
from bson import ObjectId

logger = logging.getLogger(__name__)


class InMemoryDatabase:
    """Simple in-memory database for development when MongoDB is not available"""
    
    def __init__(self):
        self.collections = {
            'users': [],
            'predictions': [],
            'training_logs': [],
            'notifications': []
        }
        self._id_counters = {
            'users': 0,
            'predictions': 0,
            'training_logs': 0,
            'notifications': 0
        }
    
    def _generate_id(self, collection_name: str) -> str:
        """Generate a simple ID for the collection"""
        self._id_counters[collection_name] += 1
        return f"{collection_name}_{self._id_counters[collection_name]}"
    
    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Find one document in the collection"""
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc
        return None
    
    async def insert_one(self, document: Dict[str, Any]) -> 'InsertResult':
        """Insert one document"""
        doc_id = self._generate_id(self.collection_name)
        document["_id"] = doc_id
        document["created_at"] = datetime.utcnow()
        self.documents.append(document)
        return InsertResult(doc_id)
    
    async def find(self, query: Dict[str, Any] = None, limit: int = None) -> List[Dict[str, Any]]:
        """Find multiple documents"""
        results = []
        for doc in self.documents:
            if query is None or all(doc.get(k) == v for k, v in query.items()):
                results.append(doc)
        return results[:limit] if limit else results
    
    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> 'UpdateResult':
        """Update one document"""
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                if "$set" in update:
                    doc.update(update["$set"])
                doc["updated_at"] = datetime.utcnow()
                return UpdateResult(1)
        return UpdateResult(0)
    
    async def delete_one(self, query: Dict[str, Any]) -> 'DeleteResult':
        """Delete one document"""
        for i, doc in enumerate(self.documents):
            if all(doc.get(k) == v for k, v in query.items()):
                del self.documents[i]
                return DeleteResult(1)
        return DeleteResult(0)


class Collection:
    """Collection wrapper for in-memory database"""
    
    def __init__(self, name: str, db: InMemoryDatabase):
        self.collection_name = name
        self.db = db
        self.documents = db.collections[name]
    
    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc
        return None
    
    async def insert_one(self, document: Dict[str, Any]) -> 'InsertResult':
        doc_id = self.db._generate_id(self.collection_name)
        document["_id"] = doc_id
        if "created_at" not in document:
            document["created_at"] = datetime.utcnow()
        self.documents.append(document)
        return InsertResult(doc_id)
    
    async def find(self, query: Dict[str, Any] = None, limit: int = None) -> List[Dict[str, Any]]:
        results = []
        for doc in self.documents:
            if query is None or all(doc.get(k) == v for k, v in query.items()):
                results.append(doc)
        return results[:limit] if limit else results
    
    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> 'UpdateResult':
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                if "$set" in update:
                    doc.update(update["$set"])
                doc["updated_at"] = datetime.utcnow()
                return UpdateResult(1)
        return UpdateResult(0)
    
    async def delete_one(self, query: Dict[str, Any]) -> 'DeleteResult':
        for i, doc in enumerate(self.documents):
            if all(doc.get(k) == v for k, v in query.items()):
                del self.documents[i]
                return DeleteResult(1)
        return DeleteResult(0)


class InMemoryDBWrapper:
    """Database wrapper that mimics MongoDB interface"""
    
    def __init__(self):
        self._db = InMemoryDatabase()
    
    @property
    def users(self):
        return Collection("users", self._db)
    
    @property
    def predictions(self):
        return Collection("predictions", self._db)
    
    @property
    def training_logs(self):
        return Collection("training_logs", self._db)
    
    @property
    def notifications(self):
        return Collection("notifications", self._db)


class InsertResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id


class UpdateResult:
    def __init__(self, modified_count):
        self.modified_count = modified_count


class DeleteResult:
    def __init__(self, deleted_count):
        self.deleted_count = deleted_count


# Global fallback database instance
fallback_db = InMemoryDBWrapper()