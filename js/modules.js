const STATUS = { pendente: 'Pendente', andamento: 'Em andamento', concluida: 'Concluída' };
const title = ['title', 'Título', 'text'], notes = ['notes', 'Observações ou link', 'textarea'],
  date = ['date', 'Data', 'date'], status = ['status', 'Situação', 'status'];

// Cada tipo: [nome, campos]. Para adicionar um campo ou tipo, edite só este arquivo.
window.KINDS = {
  semestre: ['Semestre', [title, ['date', 'Início', 'date'], ['end_date', 'Fim', 'date'], notes]],
  disciplina: ['Disciplina', [title, notes]],
  tarefa: ['Tarefa', [title, ['date', 'Prazo', 'date'], status, notes]],
  carreira: ['Objetivo de carreira', [title, date, status, notes]],
  estudo: ['Estudo', [title, date, status, notes]],
  rotina: ['Compromisso', [title, date, ['time', 'Horário', 'time'], notes]],
  meta: ['Meta semanal', [title, ['done', 'Feito', 'number'], ['total', 'Total', 'number']]],
};
window.STATUS = STATUS;
window.MODULES = [
  { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', kinds: [] },
  { id: 'faculdade', label: 'Faculdade', icon: 'graduation-cap', kinds: ['semestre', 'disciplina', 'tarefa'] },
  { id: 'carreira', label: 'Carreira', icon: 'briefcase', kinds: ['carreira'] },
  { id: 'estudos', label: 'Central de estudos', icon: 'book-open', kinds: ['estudo'] },
  { id: 'rotina', label: 'Minha rotina', icon: 'calendar-days', kinds: ['rotina'] },
  { id: 'progresso', label: 'Meu progresso', icon: 'target', kinds: ['meta'] },
];
