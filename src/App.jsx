    setShowReport(true)
  }

  const clearForm = () => {
    if (confirm('Tem certeza que deseja limpar todos os dados do formulário?')) {
      setFormData({
        nomeEmpresa: '',
        cnpj: '',
        responsavel: '',
        dataPreenchimento: new Date().toISOString().split('T')[0],
        layoutObtido: '',
        localizacaoLayout: '',
        horaExtra50: '',
        horaExtra75: '',
        horaExtra80: '',
        horaExtra100: '',
        horaExtra120: '',
        horasFaltas: '',
        outrosPercentuais: '',
        outrosPercentuaisList: [{ percentual: '', codigo: '' }],
        codigoEmpresa: '',
        formatoHoras: '',
        exportarNoturno: '',
        codigoNoturno: '',
        exportarAtestado: '',
        codigoAtestado: '',
        statusFuncionarios: '',
        observacoesFuncionarios: '',
        outrosEventos: '',
        outrosEventosList: [{ codigo: '', descricao: '' }],
        exportarBancoHoras: '',
        codigoPositivo: '',
        codigoNegativo: ''
      })
      setShowReport(false)
    }
  }

  const printReport = () => {
    window.print()
  }

  // Novas funções para email
  const verifyAccessPassword = async (password) => {
    try {
      const response = await fetch('/api/email/verify-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })
      const data = await response.json()
      return data.success
    } catch (error) {
      console.error('Erro ao verificar senha:', error)
      return false
    }
  }

  const saveEmailConfig = async () => {
    setLoading(true)
    try {
      const isValidPassword = await verifyAccessPassword(emailConfig.access_password)
      if (!isValidPassword) {
        alert('Senha de acesso incorreta')
        return
      }

      const response = await fetch('/api/email/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig)
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Configuração salva com sucesso!')
        setShowEmailConfig(false)
      } else {
        alert(`Erro: ${data.message}`)
      }
    } catch (error) {
      alert(`Erro ao salvar configuração: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const testEmailConfig = async () => {
    setLoading(true)
    try {
      const isValidPassword = await verifyAccessPassword(emailConfig.access_password)
      if (!isValidPassword) {
        alert('Senha de acesso incorreta')
        return
      }

      const response = await fetch('/api/email/test-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig)
