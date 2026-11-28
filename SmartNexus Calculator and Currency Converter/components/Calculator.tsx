
import React, { useState, useEffect, useCallback } from 'react';
import { Delete, Trash2, Equal, Percent, Divide, X, Minus, Plus, ChevronDown, ChevronUp } from 'lucide-react';

interface CalculatorProps {
  onResult: (expression: string, result: string) => void;
}

const Calculator: React.FC<CalculatorProps> = ({ onResult }) => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [shouldReset, setShouldReset] = useState(false);
  const [isScientific, setIsScientific] = useState(true);

  const handleDigit = useCallback((digit: string) => {
    if (shouldReset) {
      if (digit === '.') {
        setDisplay('0.');
      } else {
        setDisplay(digit);
      }
      setShouldReset(false);
    } else {
      if (digit === '.' && display.includes('.')) return;
      setDisplay(prev => prev === '0' && digit !== '.' ? digit : prev + digit);
    }
  }, [shouldReset, display]);

  const handleOperator = useCallback((op: string) => {
    setExpression(prev => prev + display + ' ' + op + ' ');
    setShouldReset(true);
  }, [display]);

  const handleParenthesis = (p: string) => {
    setExpression(prev => prev + p);
    setShouldReset(true);
  };

  const factorial = (n: number): number => {
    if (n < 0) return NaN;
    if (n === 0) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  };

  const calculate = useCallback(() => {
    try {
      let fullExpression = expression + display;
      // Convert visual symbols to JS math
      let sanitized = fullExpression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'Math.PI')
        .replace(/e/g, 'Math.E')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/\^/g, '**')
        .replace(/abs\(/g, 'Math.abs(');

      // Handle Factorial manually via regex for simple cases like "5!"
      sanitized = sanitized.replace(/(\d+)!/g, (match, n) => factorial(parseInt(n)).toString());

      // Evaluate
      const result = new Function(`return ${sanitized}`)();
      if (isNaN(result) || !isFinite(result)) throw new Error();

      const resultStr = Number(result).toLocaleString(undefined, { maximumFractionDigits: 8 });
      const cleanResult = resultStr.replace(/,/g, '');
      
      setDisplay(cleanResult);
      setExpression('');
      setShouldReset(true);
      onResult(fullExpression, cleanResult);
    } catch (error) {
      setDisplay('Error');
      setExpression('');
      setShouldReset(true);
    }
  }, [expression, display, onResult]);

  const applyInstantMath = (func: string) => {
    try {
      const val = parseFloat(display);
      let res = 0;
      switch(func) {
        case '1/x': res = 1 / val; break;
        case 'x2': res = val * val; break;
        case 'abs': res = Math.abs(val); break;
        default: return;
      }
      setDisplay(res.toString());
      setShouldReset(true);
    } catch (e) {
      setDisplay('Error');
    }
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
    setShouldReset(false);
  };

  const deleteLast = () => {
    if (display.length > 1) {
      setDisplay(prev => prev.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (/[0-9]/.test(e.key)) handleDigit(e.key);
    if (['+', '-', '*', '/'].includes(e.key)) {
      const ops: Record<string, string> = { '*': '×', '/': '÷', '+': '+', '-': '-' };
      handleOperator(ops[e.key]);
    }
    if (e.key === 'Enter' || e.key === '=') calculate();
    if (e.key === 'Escape') clear();
    if (e.key === 'Backspace') deleteLast();
    if (e.key === '.') handleDigit('.');
    if (e.key === '(' || e.key === ')') handleParenthesis(e.key);
  }, [handleDigit, handleOperator, calculate]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const Button = ({ children, onClick, className = '', variant = 'default' }: any) => {
    const variants: Record<string, string> = {
      default: 'bg-slate-800/80 hover:bg-slate-700 text-slate-100',
      operator: 'bg-indigo-600 hover:bg-indigo-500 text-white',
      special: 'bg-slate-700/50 hover:bg-slate-600 text-indigo-400',
      danger: 'bg-rose-900/40 hover:bg-rose-900/60 text-rose-400',
      sci: 'bg-slate-800/30 hover:bg-slate-700/40 text-slate-400 text-xs font-bold uppercase tracking-tighter'
    };
    return (
      <button
        onClick={onClick}
        className={`h-12 sm:h-14 rounded-xl flex items-center justify-center transition-all active:scale-95 shadow-sm border border-transparent hover:border-white/10 ${variants[variant]} ${className}`}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4 sm:p-6 bg-slate-900/40 rounded-[2.5rem] border border-slate-800/50 backdrop-blur-3xl shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => setIsScientific(!isScientific)}
          className={`flex items-center gap-2 text-[10px] font-black px-4 py-1.5 rounded-full border transition-all tracking-[0.2em] ${isScientific ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20' : 'border-slate-700 text-slate-500 hover:text-slate-300'}`}
        >
          {isScientific ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
          {isScientific ? 'ADVANCED MODE' : 'BASIC MODE'}
        </button>
        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">High Precision Engine</div>
      </div>

      <div className="mb-6 text-right px-6 bg-slate-950/60 py-6 rounded-3xl border border-slate-800/50 shadow-inner">
        <div className="text-slate-500 text-xs h-6 font-mono overflow-hidden whitespace-nowrap mb-1 opacity-60">
          {expression}
        </div>
        <div className="text-3xl sm:text-5xl font-black font-mono text-white truncate leading-none">
          {display}
        </div>
      </div>

      <div className={`grid ${isScientific ? 'grid-cols-5' : 'grid-cols-4'} gap-2 sm:gap-3 transition-all duration-300`}>
        {isScientific && (
          <>
            <Button variant="sci" onClick={() => setExpression(prev => prev + 'sin(')}>sin</Button>
            <Button variant="sci" onClick={() => setExpression(prev => prev + 'cos(')}>cos</Button>
            <Button variant="sci" onClick={() => setExpression(prev => prev + 'tan(')}>tan</Button>
            <Button variant="sci" onClick={() => handleDigit('π')}>π</Button>
            <Button variant="sci" onClick={() => handleDigit('e')}>e</Button>
            
            <Button variant="sci" onClick={() => setExpression(prev => prev + 'log(')}>log</Button>
            <Button variant="sci" onClick={() => setExpression(prev => prev + 'ln(')}>ln</Button>
            <Button variant="sci" onClick={() => applyInstantMath('1/x')}>1/x</Button>
            <Button variant="sci" onClick={() => setExpression(prev => prev + 'sqrt(')}>√</Button>
            <Button variant="sci" onClick={() => handleOperator('^')}>xʸ</Button>
            
            <Button variant="sci" onClick={() => handleParenthesis('(')}>(</Button>
            <Button variant="sci" onClick={() => handleParenthesis(')')}>)</Button>
            <Button variant="sci" onClick={() => applyInstantMath('x2')}>x²</Button>
            <Button variant="sci" onClick={() => setDisplay(prev => prev + '!')}>x!</Button>
            <Button variant="sci" onClick={() => handleOperator('%')}>mod</Button>
          </>
        )}
        
        <Button variant="danger" onClick={clear} className={isScientific ? 'col-span-1' : ''}><Trash2 size={18} /></Button>
        <Button variant="special" onClick={deleteLast}><Delete size={18} /></Button>
        {!isScientific && <Button variant="special" onClick={() => setDisplay(prev => (parseFloat(prev) / 100).toString())}><Percent size={18} /></Button>}
        <Button variant="operator" onClick={() => handleOperator('÷')} className="text-xl">÷</Button>
        {isScientific && <Button variant="operator" onClick={() => handleOperator('×')} className="text-xl">×</Button>}

        <Button onClick={() => handleDigit('7')}>7</Button>
        <Button onClick={() => handleDigit('8')}>8</Button>
        <Button onClick={() => handleDigit('9')}>9</Button>
        {!isScientific && <Button variant="operator" onClick={() => handleOperator('×')} className="text-xl">×</Button>}
        {isScientific && <Button variant="operator" onClick={() => handleOperator('-')} className="text-xl">−</Button>}

        <Button onClick={() => handleDigit('4')}>4</Button>
        <Button onClick={() => handleDigit('5')}>5</Button>
        <Button onClick={() => handleDigit('6')}>6</Button>
        {!isScientific && <Button variant="operator" onClick={() => handleOperator('-')} className="text-xl">−</Button>}
        {isScientific && <Button variant="operator" onClick={() => handleOperator('+')} className="text-xl">+</Button>}

        <Button onClick={() => handleDigit('1')}>1</Button>
        <Button onClick={() => handleDigit('2')}>2</Button>
        <Button onClick={() => handleDigit('3')}>3</Button>
        {!isScientific && <Button variant="operator" onClick={() => handleOperator('+')} className="text-xl">+</Button>}
        {isScientific && <Button variant="operator" onClick={calculate} className="row-span-2 h-full bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20"><Equal size={24} /></Button>}

        <Button className={isScientific ? "col-span-2" : "col-span-2"} onClick={() => handleDigit('0')}>0</Button>
        <Button onClick={() => handleDigit('.')}>.</Button>
        {!isScientific && <Button variant="operator" onClick={calculate}><Equal size={24} /></Button>}
      </div>
    </div>
  );
};

export default Calculator;
