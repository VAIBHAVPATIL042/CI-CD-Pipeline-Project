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


class InMemoryCollection:
    """In-memory collection implementation"""
    
    def __init__(self, name: str, parent_db: 'InMemoryDatabase'):
        self.name = name
        self.parent_db = parent_db
        self.documents = parent_db.collections[name]
    
    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Find one document in the collection"""
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc
        return None
    
    async def insert_one(self, document: Dict[str, Any]) -> 'InsertResult':
        """Insert one document"""
        doc_id = self.parent_db._generate_id(self.name)
        document["_id"] = doc_id
        if "created_at" not in document:
            document["created_at"] = datetime.utcnow()
        self.documents.append(document)
        return InsertResult(doc_id)
    
    async def find(self, query: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """Find documents in the collection"""
        if query is None:
            return self.documents[:]
        
        results = []
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                results.append(doc)
        return results
    
    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> 'UpdateResult':
        """Update one document"""
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                if '$set' in update:
                    doc.update(update['$set'])
                doc['updated_at'] = datetime.utcnow()
                return UpdateResult(1, 1)
        return UpdateResult(0, 0)
    
    async def delete_one(self, query: Dict[str, Any]) -> 'DeleteResult':
        """Delete one document"""
        for i, doc in enumerate(self.documents):
            if all(doc.get(k) == v for k, v in query.items()):
                del self.documents[i]
                return DeleteResult(1)
        return DeleteResult(0)


class InMemoryDatabase:
    """Simple in-memory database for development when MongoDB is not available"""
    
    def __init__(self):
        self.collections = {
            'users': [],
            'predictions': [],
            'training_logs': [],
            'notifications': [],
            'yaml_configs': []
        }
        self._id_counters = {
            'users': 0,
            'predictions': 0,
            'training_logs': 0,
            'notifications': 0,
            'yaml_configs': 0
        }
        
        # Create collection objects
        self.users = InMemoryCollection('users', self)
        self.predictions = InMemoryCollection('predictions', self)
        self.training_logs = InMemoryCollection('training_logs', self)
        self.notifications = InMemoryCollection('notifications', self)
        self.yaml_configs = InMemoryCollection('yaml_configs', self)
    
    def _generate_id(self, collection_name: str) -> str:
        """Generate a simple ID for the collection"""
        self._id_counters[collection_name] += 1
        return f"{collection_name}_{self._id_counters[collection_name]}"
    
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


class SyncCollection:
    """Synchronous collection wrapper for fallback database"""
    
    def __init__(self, name: str, db: InMemoryDatabase):
        self.name = name
        self.db = db
        self.documents = db.collections[name]
    
    def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Synchronous find_one"""
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                return doc
        return None
    
    def insert_one(self, document: Dict[str, Any]):
        """Synchronous insert_one"""
        doc_id = self.db._generate_id(self.name)
        document["_id"] = doc_id
        if "created_at" not in document:
            document["created_at"] = datetime.utcnow()
        self.documents.append(document)
        return InsertResult(doc_id)
        
    def update_one(self, query: Dict[str, Any], update: Dict[str, Any]):
        """Synchronous update_one"""
        for doc in self.documents:
            if all(doc.get(k) == v for k, v in query.items()):
                if "$set" in update:
                    doc.update(update["$set"])
                doc["updated_at"] = datetime.utcnow()
                return UpdateResult(1)
        return UpdateResult(0)
    
    def find(self, query: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """Synchronous find"""
        results = []
        for doc in self.documents:
            if query is None or all(doc.get(k) == v for k, v in query.items()):
                results.append(doc)
        return results


class InMemoryDBWrapper:
    """Database wrapper that mimics MongoDB interface (async)"""
    
    def __init__(self):
        self._db = InMemoryDatabase()
    
    @property
    def users(self):
        return InMemoryCollection("users", self._db)
    
    @property
    def predictions(self):
        return InMemoryCollection("predictions", self._db)
    
    @property
    def training_logs(self):
        return InMemoryCollection("training_logs", self._db)
    
    @property
    def notifications(self):
        return InMemoryCollection("notifications", self._db)


class SyncInMemoryDBWrapper:
    """Synchronous database wrapper that mimics MongoDB interface"""
    
    def __init__(self):
        self._db = InMemoryDatabase()
    
    @property
    def users(self):
        return SyncCollection("users", self._db)
    
    @property
    def predictions(self):
        return SyncCollection("predictions", self._db)
    
    @property
    def training_logs(self):
        return SyncCollection("training_logs", self._db)
    
    @property
    def notifications(self):
        return SyncCollection("notifications", self._db)


class InsertResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id


class UpdateResult:
    def __init__(self, modified_count):
        self.modified_count = modified_count


class DeleteResult:
    def __init__(self, deleted_count):
        self.deleted_count = deleted_count


# Global shared database instance
shared_db = InMemoryDatabase()

# Global fallback database instances sharing the same data
fallback_db = InMemoryDBWrapper()  # Async version
sync_fallback_db = SyncInMemoryDBWrapper()  # Sync version

# Make them share the same underlying database
fallback_db._db = shared_db
sync_fallback_db._db = shared_db