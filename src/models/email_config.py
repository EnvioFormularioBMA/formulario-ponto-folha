from flask_sqlalchemy import SQLAlchemy
from cryptography.fernet import Fernet
import os
import base64

db = SQLAlchemy()

class EmailConfig(db.Model):
    __tablename__ = 'email_configs'
    
    id = db.Column(db.Integer, primary_key=True)
    smtp_server = db.Column(db.String(255), nullable=False)
    smtp_port = db.Column(db.Integer, nullable=False)
    email = db.Column(db.String(255), nullable=False)
    password_encrypted = db.Column(db.Text, nullable=False)
    use_ssl = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    updated_at = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())
    
    @staticmethod
    def get_encryption_key():
        """Gera ou recupera a chave de criptografia"""
        key_file = os.path.join(os.path.dirname(__file__), '..', 'database', 'encryption.key')
        
        if os.path.exists(key_file):
            with open(key_file, 'rb') as f:
                return f.read()
        else:
            key = Fernet.generate_key()
            os.makedirs(os.path.dirname(key_file), exist_ok=True)
            with open(key_file, 'wb') as f:
                f.write(key)
            return key
    
    def encrypt_password(self, password):
        """Criptografa a senha"""
        key = self.get_encryption_key()
        f = Fernet(key)
        encrypted_password = f.encrypt(password.encode())
        self.password_encrypted = base64.b64encode(encrypted_password).decode()
    
    def decrypt_password(self):
        """Descriptografa a senha"""
        key = self.get_encryption_key()
        f = Fernet(key)
        encrypted_password = base64.b64decode(self.password_encrypted.encode())
        return f.decrypt(encrypted_password).decode()
    
    @classmethod
    def get_current_config(cls):
        """Retorna a configuração atual (mais recente)"""
        return cls.query.order_by(cls.updated_at.desc()).first()
    
    def to_dict(self):
        """Converte para dicionário (sem a senha)"""
        return {
            'id': self.id,
            'smtp_server': self.smtp_server,
            'smtp_port': self.smtp_port,
            'email': self.email,
            'use_ssl': self.use_ssl,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

