import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, Check, X, Copy, Shuffle } from 'lucide-react';
import { spreadDigits } from './lib/digits';
import { DOCUMENTS, type DocKey } from './lib/documents';
import { validateList } from './lib/validate-list';

const MAX_QUANTITY = 100;
const MAX_VALIDATOR_ROWS = 8;
const MAX_ENTRY_PREVIEW = 40;
const DOC_KEYS = Object.keys(DOCUMENTS) as DocKey[];

type CopyTarget = 'generator' | 'validator';

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function initialDocKey(): DocKey {
  return window.location.hash === '#cnpj' ? 'cnpj' : 'cpf';
}

function App() {
  const [docKey, setDocKey] = useState<DocKey>(initialDocKey);
  const doc = DOCUMENTS[docKey];
  const [digits, setDigits] = useState<string[]>(() => Array<string>(doc.cells).fill(''));
  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [semPontuacao, setSemPontuacao] = useState<boolean>(false);
  const [letters, setLetters] = useState<boolean>(false);
  const [results, setResults] = useState<string[]>([]);
  const [notice, setNotice] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [validationInput, setValidationInput] = useState<string>('');
  const [copied, setCopied] = useState<{ message: string; target: CopyTarget }>({ message: '', target: 'generator' });
  const [error, setError] = useState<string>('');
  const [listError, setListError] = useState<string>('');
  const digitInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const copiedTimer = useRef<number>();

  const quantity = Math.min(MAX_QUANTITY, Math.max(1, parseInt(quantityInput, 10) || 1));
  const isList = results.length > 1 || notice !== '';
  const checkStart = doc.cells - 2;
  const list = validateList(validationInput, doc);
  const showList = list.total > 1 || list.truncated;
  const validatorRows = Math.min(MAX_VALIDATOR_ROWS, validationInput.split('\n').length);

  const outputOf = (value: string) => (semPontuacao ? value : doc.format(value));

  const clearCopied = () => setCopied(prev => ({ ...prev, message: '' }));

  const announceCopy = (message: string, target: CopyTarget) => {
    window.clearTimeout(copiedTimer.current);
    setCopied({ message, target });
    copiedTimer.current = window.setTimeout(clearCopied, 2000);
  };

  const copiedFor = (target: CopyTarget) => (copied.target === target ? copied.message : '');

  const resetOutput = () => {
    window.clearTimeout(copiedTimer.current);
    clearCopied();
    setError('');
    setNotice('');
  };

  const switchDoc = (key: DocKey) => {
    setDocKey(key);
    setDigits(Array<string>(DOCUMENTS[key].cells).fill(''));
    setResults([]);
    setValidationInput('');
    setListError('');
    resetOutput();
    window.history.replaceState(null, '', key === 'cnpj' ? '#cnpj' : window.location.pathname + window.location.search);
  };

  const runGenerate = (pinned: string[]) => {
    const found = doc.generate(pinned, quantity, letters);
    resetOutput();
    if (found.length === 0) {
      setResults([]);
      setError(`Não existe um ${doc.label} válido com essa combinação de ${doc.unit}s. Mude algum valor fixado e tente de novo.`);
      return;
    }
    setResults(found);
    if (found.length < quantity) {
      setNotice(found.length === 1
        ? `Só existe 1 combinação com esses ${doc.unit}s.`
        : `Só existem ${found.length} combinações com esses ${doc.unit}s.`);
    }
  };

  const clearAll = () => {
    setDigits(Array<string>(doc.cells).fill(''));
    setResults([]);
    resetOutput();
  };

  const copyText = (text: string, message: string, target: CopyTarget = 'generator') => {
    const showError = target === 'validator' ? setListError : setError;
    navigator.clipboard.writeText(text).then(() => {
      showError('');
      announceCopy(message, target);
    }).catch(() => {
      showError(`Não foi possível copiar automaticamente. Selecione e copie o ${doc.label} manualmente.`);
    });
  };

  const downloadTxt = () => {
    const url = URL.createObjectURL(new Blob([results.map(outputOf).join('\n')], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const updateDigit = (index: number, value: string) => {
    const char = value.toUpperCase();
    if (char === '' || doc.accepts(index, char)) {
      setDigits(prev => prev.map((digit, i) => (i === index ? char : digit)));
      if (char !== '' && index < doc.cells - 1) {
        digitInputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleDigitPaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const { cells, focus } = spreadDigits(digits, index, e.clipboardData.getData('text'), doc.accepts);
    setDigits(cells);
    digitInputRefs.current[focus]?.focus();
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      digitInputRefs.current[index - 1]?.focus();
    }
  };

  useEffect(() => {
    const clean = doc.clean(validationInput);
    setIsValid(clean.length >= doc.cells ? doc.validate(clean) : null);
  }, [validationInput, doc]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <main className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Gerador de {doc.label} Personalizado
          </h1>
          <p className="text-gray-600 mb-6">
            Gere {doc.label}s válidos com controle total sobre cada {doc.unit}
          </p>
          <div role="group" aria-label="Tipo de documento" className="inline-flex gap-2">
            {DOC_KEYS.map(key => (
              <button
                key={key}
                type="button"
                aria-pressed={docKey === key}
                onClick={() => switchDoc(key)}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  docKey === key ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {DOCUMENTS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <Shuffle className="mr-2 text-blue-600" />
              Gerador de {doc.label}
            </h2>

            <div className="mb-6">
              <p id="digits-label" className="block text-sm font-medium text-gray-700 mb-3">
                Preencha apenas os {doc.unit}s desejados (deixe em branco para gerar aleatório):
              </p>
              <div role="group" aria-labelledby="digits-label" className={`grid ${doc.gridClass} gap-1 sm:gap-2 mb-4`}>
                {Array.from({ length: doc.cells }, (_, i) => (
                  <div key={i} className="text-center">
                    <input
                      ref={(el) => { digitInputRefs.current[i] = el; }}
                      type="text"
                      inputMode={doc.inputMode}
                      maxLength={1}
                      value={digits[i]}
                      onChange={(e) => updateDigit(i, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(i, e)}
                      onPaste={(e) => handleDigitPaste(i, e)}
                      onFocus={(e) => e.target.select()}
                      aria-label={i >= checkStart ? `Dígito verificador ${i + 1} do ${doc.label}` : `Dígito ${i + 1} do ${doc.label}`}
                      className="w-full h-12 text-center text-lg font-mono border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                      placeholder="•"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      {i + 1}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-xs text-gray-500 mb-4">
                Posições {checkStart + 1} e {doc.cells} são dígitos verificadores. Se você fixar algum, o gerador procura uma combinação para os outros {doc.unit}s que resulte exatamente nesse valor.
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-4 mb-6">
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Quantidade
                </label>
                <input
                  id="quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_QUANTITY}
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(e.target.value)}
                  onBlur={() => setQuantityInput(String(quantity))}
                  className="w-24 h-10 px-3 text-lg font-mono border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
              {doc.letterOption && (
                <label className="flex items-center gap-2 h-10 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={letters}
                    onChange={(e) => setLetters(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Com letras (formato novo)
                </label>
              )}
              <label className="flex items-center gap-2 h-10 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={semPontuacao}
                  onChange={(e) => setSemPontuacao(e.target.checked)}
                  className="h-4 w-4"
                />
                Sem pontuação
              </label>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              <button
                onClick={() => runGenerate(digits)}
                className="flex-1 min-h-[2.5rem] bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Gerar {doc.label}
              </button>
              <button
                onClick={() => runGenerate(Array<string>(doc.cells).fill(''))}
                className="flex-1 min-h-[2.5rem] bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Aleatório
              </button>
              <button
                onClick={clearAll}
                className="min-h-[2.5rem] bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Limpar
              </button>
            </div>

            {error && (
              <p role="alert" className="mb-4 p-3 rounded-lg bg-red-100 border border-red-200 text-red-800 text-sm">
                {error}
              </p>
            )}

            {results.length > 0 && (isList ? (
              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-4">
                <ul
                  aria-label={`${doc.label}s gerados`}
                  tabIndex={0}
                  className="max-h-64 overflow-y-auto font-mono text-lg text-gray-800 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                >
                  {results.map((value) => (
                    <li key={value}>{outputOf(value)}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => copyText(results.map(outputOf).join('\n'), `${doc.label}s copiados!`)}
                    className="flex-1 min-h-[2.5rem] bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Copiar todos
                  </button>
                  <button
                    onClick={downloadTxt}
                    className="flex-1 min-h-[2.5rem] bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Baixar .txt
                  </button>
                </div>
                {notice && (
                  <p role="status" className="text-amber-800 text-sm mt-2">
                    {notice}
                  </p>
                )}
                <p role="status" className="text-green-700 text-sm mt-2 empty:hidden">
                  {copiedFor('generator')}
                </p>
              </div>
            ) : (
              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm text-gray-600">{doc.label} Gerado:</p>
                    <p className="text-xl sm:text-2xl font-mono font-bold text-gray-800">
                      {outputOf(results[0])}
                    </p>
                  </div>
                  <button
                    onClick={() => copyText(outputOf(results[0]), `${doc.label} copiado!`)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white h-10 w-10 shrink-0 flex items-center justify-center rounded-lg transition-colors"
                    title={`Copiar ${doc.label}`}
                    aria-label={`Copiar ${doc.label}`}
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <p role="status" className="text-green-700 text-sm mt-2 empty:hidden">
                  {copiedFor('generator')}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <Check className="mr-2 text-green-600" />
              Validador de {doc.label}
            </h2>

            <div className="mb-6">
              <label htmlFor="validation-input" className="block text-sm font-medium text-gray-700 mb-2">
                Digite ou cole um ou mais {doc.label}s, um por linha:
              </label>
              <textarea
                id="validation-input"
                rows={validatorRows}
                inputMode={doc.inputMode}
                value={validationInput}
                onChange={(e) => {
                  setValidationInput(e.target.value);
                  setListError('');
                }}
                placeholder={doc.placeholder}
                className="block w-full resize-none px-4 py-3 text-lg font-mono border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>

            {!showList && isValid !== null && (
              <div role="status" className={`p-4 rounded-lg flex items-center ${
                isValid
                  ? 'bg-green-100 border border-green-200 text-green-800'
                  : 'bg-red-100 border border-red-200 text-red-800'
              }`}>
                {isValid ? (
                  <Check className="mr-2 h-5 w-5" />
                ) : (
                  <X className="mr-2 h-5 w-5" />
                )}
                <span className="font-medium">
                  {isValid ? `${doc.label} válido!` : `${doc.label} inválido!`}
                </span>
              </div>
            )}

            <div role="status" className="font-medium text-gray-800">
              {showList && (
                <>
                  <p>{plural(list.validCount, 'válido')}, {plural(list.invalid.length, 'inválido')}</p>
                  {list.repeated > 0 && <p>{plural(list.repeated, 'repetido')}</p>}
                  {list.truncated && (
                    <p className="text-amber-800 text-sm">Só as primeiras 1.000 linhas foram conferidas.</p>
                  )}
                </>
              )}
            </div>

            {showList && list.invalid.length > 0 && (
              <ul
                aria-label="Inválidos"
                tabIndex={0}
                className="mt-3 max-h-64 overflow-y-auto p-3 rounded-lg bg-red-100 border border-red-200 text-red-800 text-sm space-y-1 break-words focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {list.invalid.map(({ line, text, reason }, i) => (
                  <li key={i}>
                    Linha {line}: <span className="font-mono">{text.length > MAX_ENTRY_PREVIEW ? `${text.slice(0, MAX_ENTRY_PREVIEW)}…` : text}</span>, {reason}
                  </li>
                ))}
              </ul>
            )}

            {showList && list.valid.length > 0 && list.invalid.length > 0 && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => copyText(list.valid.map(outputOf).join('\n'), 'Válidos copiados!', 'validator')}
                  className="w-full min-h-[2.5rem] bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Copiar só os válidos
                </button>
                {listError && (
                  <p role="alert" className="mt-2 p-3 rounded-lg bg-red-100 border border-red-200 text-red-800 text-sm">
                    {listError}
                  </p>
                )}
                <p role="status" className="text-green-700 text-sm mt-2 empty:hidden">
                  {copiedFor('validator')}
                </p>
              </div>
            )}

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">Como funciona:</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• No gerador, preencha apenas os {doc.unit}s que deseja fixar</li>
                <li>• Os dígitos verificadores são calculados automaticamente</li>
                <li>• Deixe campos em branco para gerar aleatoriamente</li>
                <li>• Todos os {doc.label}s gerados são matematicamente válidos</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>⚠️ Este gerador é apenas para fins educacionais e testes de sistema.</p>
          <p>Não use {doc.label}s gerados para fins fraudulentos ou ilegais.</p>
        </div>
      </main>
    </div>
  );
}

export default App;
