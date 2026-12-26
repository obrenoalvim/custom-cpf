import { validateCPF, formatCPF, generateCPFs } from './cpf';
import { validateCNPJ, formatCNPJ, cleanCNPJ, generateCNPJs } from './cnpj';

export type DocKey = 'cpf' | 'cnpj';

export interface DocConfig {
  label: string;
  unit: string;
  cells: number;
  gridClass: string;
  inputMode: 'numeric' | 'text';
  placeholder: string;
  filename: string;
  letterOption: boolean;
  accepts: (index: number, char: string) => boolean;
  clean: (text: string) => string;
  format: (value: string) => string;
  validate: (value: string) => boolean;
  generate: (pinned: string[], count: number, letters: boolean) => string[];
}

export const DOCUMENTS: Record<DocKey, DocConfig> = {
  cpf: {
    label: 'CPF',
    unit: 'dígito',
    cells: 11,
    gridClass: 'grid-cols-11',
    inputMode: 'numeric',
    placeholder: '000.000.000-00',
    filename: 'cpfs.txt',
    letterOption: false,
    accepts: (_index, char) => /\d/.test(char),
    clean: text => text.replace(/\D/g, ''),
    format: formatCPF,
    validate: validateCPF,
    generate: generateCPFs,
  },
  cnpj: {
    label: 'CNPJ',
    unit: 'caractere',
    cells: 14,
    gridClass: 'grid-cols-7',
    inputMode: 'text',
    placeholder: '00.000.000/0000-00',
    filename: 'cnpjs.txt',
    letterOption: true,
    accepts: (index, char) => (index < 12 ? /[A-Z0-9]/.test(char) : /\d/.test(char)),
    clean: cleanCNPJ,
    format: formatCNPJ,
    validate: validateCNPJ,
    generate: generateCNPJs,
  },
};
