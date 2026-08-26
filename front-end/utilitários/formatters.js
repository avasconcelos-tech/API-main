// Formata números para o padrão de moeda brasileira (R$)
export function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor || 0);
}

// Formata strings ISO/Data em padrão DD/MM/AAAA - HH:mm
export function formatarData(dataIso) {
    if (!dataIso) return '-';
    const data = new Date(dataIso);
    return data.toLocaleString('pt-BR');
}