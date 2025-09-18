from flask import Blueprint, request, jsonify
from src.models.email_config_gmail import EmailConfig

email_bp = Blueprint('email', __name__)

@email_bp.route('/config', methods=['GET'])
def get_email_config():
    """Retorna a configuração atual de email (sem a senha)"""
    try:
        email_config = EmailConfig()
        config = email_config.get_config()
        if config:
            # Remove a senha da resposta por segurança
            config_response = config.copy()
            config_response.pop('password', None)
            return jsonify({'success': True, 'config': config_response})
        else:
            return jsonify({'success': True, 'config': None})
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao buscar configuração: {str(e)}'}), 500

@email_bp.route('/config', methods=['POST'])
def save_email_config():
    """Salva a configuração de email"""
    try:
        data = request.get_json()
        
        # Valida campos obrigatórios
        required_fields = ['smtp_server', 'smtp_port', 'email', 'password']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'success': False, 'message': f'Campo {field} é obrigatório'}), 400
        
        # Validações específicas para Gmail
        email = data.get('email', '').lower()
        smtp_server = data.get('smtp_server', '').lower()
        smtp_port = int(data.get('smtp_port', 0))
        
        if 'gmail.com' in email or 'gmail.com' in smtp_server:
            if smtp_server != 'smtp.gmail.com':
                return jsonify({'success': False, 'message': 'Para Gmail, use smtp.gmail.com como servidor SMTP'}), 400
            
            if smtp_port not in [587, 465]:
                return jsonify({'success': False, 'message': 'Para Gmail, use porta 587 (TLS) ou 465 (SSL)'}), 400
        
        # Cria instância do EmailConfig
        email_config = EmailConfig()
        
        # Salva a configuração
        success = email_config.save_config(
            smtp_server=data.get('smtp_server'),
            smtp_port=int(data.get('smtp_port')),
            email=data.get('email'),
            password=data.get('password'),
            use_ssl=data.get('use_ssl', True)
        )
        
        if success:
            return jsonify({'success': True, 'message': 'Configuração salva com sucesso'})
        else:
            return jsonify({'success': False, 'message': 'Erro ao salvar configuração'}), 500
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao salvar configuração: {str(e)}'}), 500

@email_bp.route('/test-config', methods=['POST'])
def test_email_config():
    """Testa a configuração de email"""
    try:
        data = request.get_json()
        
        # Valida campos obrigatórios
        required_fields = ['smtp_server', 'smtp_port', 'email', 'password']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'success': False, 'message': f'Campo {field} é obrigatório'}), 400
        
        # Cria instância do EmailConfig
        email_config = EmailConfig()
        
        # Testa a conexão
        success, message = email_config.test_connection(
            smtp_server=data.get('smtp_server'),
            smtp_port=int(data.get('smtp_port')),
            email=data.get('email'),
            password=data.get('password'),
            use_ssl=data.get('use_ssl', True)
        )
        
        if success:
            return jsonify({'success': True, 'message': message})
        else:
            return jsonify({'success': False, 'message': message}), 400
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao testar configuração: {str(e)}'}), 500

@email_bp.route('/send-report', methods=['POST'])
def send_report():
    """Envia o relatório por email"""
    try:
        data = request.get_json()
        recipient_email = data.get('recipient_email')
        report_html = data.get('report_html')
        company_name = data.get('company_name', 'Empresa')
        
        if not recipient_email or not report_html:
            return jsonify({'success': False, 'message': 'Email do destinatário e conteúdo do relatório são obrigatórios'}), 400
        
        # Cria instância do EmailConfig
        email_config = EmailConfig()
        
        # Prepara o conteúdo HTML completo do email
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Relatório de Configuração Ponto-Folha</title>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; }}
                .header {{ background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin-bottom: 20px; }}
                .content {{ padding: 20px; background-color: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }}
                .footer {{ background-color: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #666; border-radius: 8px; margin-top: 20px; }}
                h1 {{ color: #1e40af; margin: 0; }}
                h2 {{ color: #1e40af; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; }}
                .company-info {{ background-color: #eff6ff; padding: 15px; border-radius: 6px; margin: 15px 0; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Relatório de Configuração Ponto-Folha</h1>
                <div class="company-info">
                    <strong>Empresa:</strong> {company_name}
                </div>
            </div>
            <div class="content">
                {report_html}
            </div>
            <div class="footer">
                <p>Este relatório foi gerado automaticamente pelo sistema de configuração Ponto-Folha.</p>
                <p>Para dúvidas ou suporte, entre em contato com a equipe técnica.</p>
            </div>
        </body>
        </html>
        """
        
        # Envia o email
        success, message = email_config.send_email(
            recipient_email=recipient_email,
            subject=f'Relatório de Configuração Ponto-Folha - {company_name}',
            html_content=html_content
        )
        
        if success:
            return jsonify({'success': True, 'message': message})
        else:
            return jsonify({'success': False, 'message': message}), 500
        
    except Exception as e:
        return jsonify({'success': False, 'message': f'Erro ao enviar email: {str(e)}'}), 500

