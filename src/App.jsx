import { useState, useEffect } from 'react'
import { Plus, Trash2, Home, TrendingUp, Eye, EyeOff, ChevronRight, ArrowUpRight, ArrowDownLeft, Wallet, Edit2 } from 'lucide-react'
import './App.css'

function App() {
  const [salary, setSalary] = useState(() => {
    const saved = localStorage.getItem('salary')
    return saved ? parseFloat(saved) : 2500.00
  })

  const [totalInvestments, setTotalInvestments] = useState(() => {
    const saved = localStorage.getItem('totalInvestments')
    return saved ? parseFloat(saved) : 500.00
  })

  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem('budgets')
    return saved ? JSON.parse(saved) : [
      { 
        id: 'budget-1', 
        description: 'Lazer', 
        category: 'Pessoal',
        budgetValue: 200.00, 
        launches: [
          { id: 'launch-1', value: 10.00, date: '2024-10-01', description: 'Cinema' }
        ]
      }
    ]
  })

  const [fixedExpenses, setFixedExpenses] = useState(() => {
    const saved = localStorage.getItem('fixedExpenses')
    return saved ? JSON.parse(saved) : [
      { id: 'fixed-1', description: 'Academia', value: 171.40, category: 'Pessoal', dueDate: 5, paid: false },
      { id: 'fixed-2', description: 'Tim', value: 30.00, category: 'Pessoal', dueDate: 10, paid: false },
    ]
  })

  const [activeTab, setActiveTab] = useState('home')
  const [showBalance, setShowBalance] = useState(true)
  const [editingBudget, setEditingBudget] = useState(null)
  const [editingFixed, setEditingFixed] = useState(null)
  
  const [newBudget, setNewBudget] = useState({ description: '', budgetValue: '' })
  const [newLaunch, setNewLaunch] = useState({ budgetId: '', value: '', description: '' })
  const [newInvestment, setNewInvestment] = useState({ value: '', type: 'add', reflectOnSalary: 'yes' })
  const [newFixedExpense, setNewFixedExpense] = useState({ description: '', value: '', dueDate: '' })

  useEffect(() => {
    localStorage.setItem('salary', salary.toString())
    localStorage.setItem('totalInvestments', totalInvestments.toString())
    localStorage.setItem('budgets', JSON.stringify(budgets))
    localStorage.setItem('fixedExpenses', JSON.stringify(fixedExpenses))
  }, [salary, totalInvestments, budgets, fixedExpenses])

  // Budget Functions
  const addBudget = (category) => {
    if (!newBudget.description || !newBudget.budgetValue) return
    if (editingBudget) {
      setBudgets(budgets.map(b => b.id === editingBudget.id ? { ...editingBudget, description: newBudget.description, budgetValue: parseFloat(newBudget.budgetValue) } : b))
      setEditingBudget(null)
    } else {
      setBudgets([...budgets, {
        id: `budget-${Date.now()}`,
        description: newBudget.description,
        category: category,
        budgetValue: parseFloat(newBudget.budgetValue),
        launches: []
      }])
    }
    setNewBudget({ description: '', budgetValue: '' })
  }

  const removeBudget = (id) => setBudgets(budgets.filter(b => b.id !== id))

  const startEditBudget = (budget) => {
    setEditingBudget(budget)
    setNewBudget({ description: budget.description, budgetValue: budget.budgetValue.toString() })
  }

  // Launch Functions
  const addLaunch = () => {
    if (!newLaunch.budgetId || !newLaunch.value) return
    setBudgets(budgets.map(budget => {
      if (budget.id === newLaunch.budgetId) {
        return {
          ...budget,
          launches: [...budget.launches, {
            id: `launch-${Date.now()}`,
            value: parseFloat(newLaunch.value),
            date: new Date().toISOString().split('T')[0],
            description: newLaunch.description
          }]
        }
      }
      return budget
    }))
    setNewLaunch({ budgetId: '', value: '', description: '' })
  }

  const removeLaunch = (budgetId, launchId) => {
    setBudgets(budgets.map(budget => {
      if (budget.id === budgetId) {
        return { ...budget, launches: budget.launches.filter(l => l.id !== launchId) }
      }
      return budget
    }))
  }

  // Fixed Expense Functions
  const addFixedExpense = (category) => {
    if (!newFixedExpense.description || !newFixedExpense.value || !newFixedExpense.dueDate) return
    if (editingFixed) {
      setFixedExpenses(fixedExpenses.map(e => e.id === editingFixed.id ? { ...editingFixed, description: newFixedExpense.description, value: parseFloat(newFixedExpense.value), dueDate: parseInt(newFixedExpense.dueDate) } : e))
      setEditingFixed(null)
    } else {
      setFixedExpenses([...fixedExpenses, {
        id: `fixed-${Date.now()}`,
        description: newFixedExpense.description,
        category: category,
        value: parseFloat(newFixedExpense.value),
        dueDate: parseInt(newFixedExpense.dueDate),
        paid: false
      }])
    }
    setNewFixedExpense({ description: '', value: '', dueDate: '' })
  }

  const removeFixedExpense = (id) => setFixedExpenses(fixedExpenses.filter(e => e.id !== id))

  const startEditFixed = (expense) => {
    setEditingFixed(expense)
    setNewFixedExpense({ description: expense.description, value: expense.value.toString(), dueDate: expense.dueDate.toString() })
  }

  // Investment Functions
  const handleInvestmentChange = () => {
    if (!newInvestment.value || isNaN(parseFloat(newInvestment.value))) return
    const value = parseFloat(newInvestment.value)
    setTotalInvestments(newInvestment.type === 'add' ? totalInvestments + value : totalInvestments - value)
    setNewInvestment({ value: '', type: 'add', reflectOnSalary: 'yes' })
  }

  // Calculations
  const totalLaunchesPessoal = budgets.filter(b => b.category === 'Pessoal').reduce((sum, b) => sum + b.launches.reduce((s, l) => s + l.value, 0), 0)
  const totalFixedExpensesPessoal = fixedExpenses.filter(e => e.category === 'Pessoal').reduce((sum, e) => sum + e.value, 0)
  const totalPessoal = totalLaunchesPessoal + totalFixedExpensesPessoal

  const totalLaunchesICar = budgets.filter(b => b.category === 'iCar').reduce((sum, b) => sum + b.launches.reduce((s, l) => s + l.value, 0), 0)
  const totalFixedExpensesICar = fixedExpenses.filter(e => e.category === 'iCar').reduce((sum, e) => sum + e.value, 0)
  const totalICar = totalLaunchesICar + totalFixedExpensesICar

  const totalExpenses = totalPessoal + totalICar + totalInvestments
  const remainingSalary = salary - totalExpenses

  // Home Tab
  const HomeTab = () => (
    <div className="space-y-6 pb-32">
      <div className="pt-6 px-4">
        <p className="text-slate-500 text-sm">Bem-vindo!</p>
        <h1 className="text-white text-3xl font-bold">iCar Despesas</h1>
      </div>

      {/* Salary Input */}
      <div className="px-4">
        <label className="text-slate-400 text-sm block mb-2">Salário Mensal</label>
        <div className="relative">
          <span className="absolute left-4 top-3 text-white font-bold">R$</span>
          <input 
            type="number" 
            step="0.01" 
            value={salary} 
            onChange={(e) => setSalary(parseFloat(e.target.value) || 0)} 
            className="w-full bg-gradient-to-r from-slate-800 to-slate-700 border border-slate-600 rounded-2xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition" 
          />
        </div>
      </div>

      {/* Balance Card */}
      <div className="px-4">
        <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-blue-700 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-blue-200 text-sm mb-2">Saldo Restante</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-4xl font-bold">
                    {showBalance ? `R$ ${remainingSalary.toFixed(2)}` : '••••••'}
                  </h2>
                  <button onClick={() => setShowBalance(!showBalance)} className="p-2 hover:bg-white/10 rounded-lg transition">
                    {showBalance ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <Wallet className="w-8 h-8 text-blue-200" />
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-blue-200 mb-1">Salário</p>
                <p className="font-semibold">R$ {salary.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-blue-200 mb-1">Gasto</p>
                <p className="font-semibold text-red-300">R$ {totalExpenses.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-blue-200 mb-1">Investido</p>
                <p className="font-semibold text-green-300">R$ {totalInvestments.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-4 grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600 hover:border-slate-500 transition">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm">Pessoal</p>
            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <span className="text-blue-400 text-xs">👤</span>
            </div>
          </div>
          <p className="text-white text-xl font-bold">R$ {totalPessoal.toFixed(2)}</p>
        </div>
        <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600 hover:border-slate-500 transition">
          <div className="flex items-center justify-between mb-2">
            <p className="text-slate-400 text-sm">iCar</p>
            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <span className="text-purple-400 text-xs">💼</span>
            </div>
          </div>
          <p className="text-white text-xl font-bold">R$ {totalICar.toFixed(2)}</p>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="px-4">
        <h3 className="text-white font-bold mb-4">Despesas Recentes</h3>
        <div className="space-y-3">
          {budgets.slice(0, 3).map(budget => {
            const totalLaunched = budget.launches.reduce((sum, l) => sum + l.value, 0)
            const remaining = budget.budgetValue - totalLaunched
            return (
              <div key={budget.id} className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600 hover:border-slate-500 transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-white font-semibold">{budget.description}</p>
                    <p className="text-slate-400 text-xs">{budget.category}</p>
                  </div>
                  <p className="text-green-400 text-sm font-semibold">R$ {remaining.toFixed(2)}</p>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-1.5">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full" style={{ width: `${Math.min((totalLaunched / budget.budgetValue) * 100, 100)}%` }}></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  // Expenses Tab (Pessoal or iCar)
  const ExpensesTabContent = ({ category, categoryLabel }) => (
    <div className="space-y-6 pb-32">
      <div className="pt-6 px-4">
        <h1 className="text-white text-2xl font-bold">{categoryLabel}</h1>
      </div>

      {/* Add Budget Form */}
      <div className="px-4 bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600">
        <h3 className="text-white font-bold mb-3">{editingBudget ? 'Editar Orçamento' : 'Novo Orçamento'}</h3>
        <input 
          type="text" 
          placeholder="Descrição" 
          value={newBudget.description} 
          onChange={(e) => setNewBudget({ ...newBudget, description: e.target.value })} 
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-2 transition" 
        />
        <input 
          type="number" 
          step="0.01" 
          placeholder="Valor" 
          value={newBudget.budgetValue} 
          onChange={(e) => setNewBudget({ ...newBudget, budgetValue: e.target.value })} 
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-3 transition" 
        />
        <div className="flex gap-2">
          <button onClick={() => addBudget(category)} className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition">
            <Plus className="w-4 h-4 inline mr-2" />
            {editingBudget ? 'Atualizar' : 'Adicionar'}
          </button>
          {editingBudget && (
            <button onClick={() => { setEditingBudget(null); setNewBudget({ description: '', budgetValue: '' }); }} className="flex-1 bg-slate-700 text-white font-bold py-2 rounded-lg hover:bg-slate-600 transition">
              Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Add Fixed Expense Form */}
      <div className="px-4 bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600">
        <h3 className="text-white font-bold mb-3">{editingFixed ? 'Editar Despesa Fixa' : 'Nova Despesa Fixa'}</h3>
        <input 
          type="text" 
          placeholder="Descrição" 
          value={newFixedExpense.description} 
          onChange={(e) => setNewFixedExpense({ ...newFixedExpense, description: e.target.value })} 
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-2 transition" 
        />
        <input 
          type="number" 
          step="0.01" 
          placeholder="Valor" 
          value={newFixedExpense.value} 
          onChange={(e) => setNewFixedExpense({ ...newFixedExpense, value: e.target.value })} 
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-2 transition" 
        />
        <input 
          type="number" 
          min="1" 
          max="31" 
          placeholder="Dia" 
          value={newFixedExpense.dueDate} 
          onChange={(e) => setNewFixedExpense({ ...newFixedExpense, dueDate: e.target.value })} 
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-3 transition" 
        />
        <div className="flex gap-2">
          <button onClick={() => addFixedExpense(category)} className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold py-2 rounded-lg hover:from-orange-700 hover:to-red-700 transition">
            <Plus className="w-4 h-4 inline mr-2" />
            {editingFixed ? 'Atualizar' : 'Adicionar'}
          </button>
          {editingFixed && (
            <button onClick={() => { setEditingFixed(null); setNewFixedExpense({ description: '', value: '', dueDate: '' }); }} className="flex-1 bg-slate-700 text-white font-bold py-2 rounded-lg hover:bg-slate-600 transition">
              Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Budgets List */}
      <div className="px-4">
        <h3 className="text-white font-bold mb-3">Orçamentos</h3>
        <div className="space-y-3">
          {budgets.filter(b => b.category === category).map(budget => {
            const totalLaunched = budget.launches.reduce((sum, l) => sum + l.value, 0)
            const remaining = budget.budgetValue - totalLaunched
            return (
              <div key={budget.id} className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600 hover:border-slate-500 transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-white font-semibold">{budget.description}</p>
                    <p className="text-slate-400 text-xs">R$ {totalLaunched.toFixed(2)} / R$ {budget.budgetValue.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEditBudget(budget)} className="text-blue-400 hover:text-blue-300 transition">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => removeBudget(budget.id)} className="text-red-400 hover:text-red-300 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" style={{ width: `${Math.min((totalLaunched / budget.budgetValue) * 100, 100)}%` }}></div>
                </div>
                
                {/* Launches */}
                {budget.launches.length > 0 && (
                  <div className="bg-slate-700/50 rounded-lg p-2 mb-3 space-y-1">
                    {budget.launches.map(launch => (
                      <div key={launch.id} className="flex justify-between items-center text-xs">
                        <span className="text-slate-300">{launch.description || 'Lançamento'}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-red-400">-R$ {launch.value.toFixed(2)}</span>
                          <button onClick={() => removeLaunch(budget.id, launch.id)} className="text-red-500 hover:text-red-400 transition">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Launch */}
                <div className="grid grid-cols-3 gap-2">
                  <input 
                    type="text" 
                    placeholder="Desc" 
                    value={newLaunch.budgetId === budget.id ? newLaunch.description : ''} 
                    onChange={(e) => { if (newLaunch.budgetId === budget.id) setNewLaunch({ ...newLaunch, description: e.target.value }) }} 
                    onFocus={() => setNewLaunch({ ...newLaunch, budgetId: budget.id })} 
                    className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition" 
                  />
                  <input 
                    type="number" 
                    step="0.01" 
                    placeholder="Valor" 
                    value={newLaunch.budgetId === budget.id ? newLaunch.value : ''} 
                    onChange={(e) => { if (newLaunch.budgetId === budget.id) setNewLaunch({ ...newLaunch, value: e.target.value }) }} 
                    onFocus={() => setNewLaunch({ ...newLaunch, budgetId: budget.id })} 
                    className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition" 
                  />
                  <button onClick={addLaunch} disabled={newLaunch.budgetId !== budget.id} className="bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition">
                    <Plus className="w-3 h-3 mx-auto" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Fixed Expenses List */}
      <div className="px-4">
        <h3 className="text-white font-bold mb-3">Despesas Fixas</h3>
        <div className="space-y-2">
          {fixedExpenses.filter(e => e.category === category).map(expense => (
            <div key={expense.id} className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg p-3 border border-slate-600 hover:border-slate-500 transition flex justify-between items-center">
              <div>
                <p className="text-white font-semibold text-sm">{expense.description}</p>
                <p className="text-slate-400 text-xs">Dia {expense.dueDate}</p>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-white font-bold">R$ {expense.value.toFixed(2)}</p>
                <button onClick={() => startEditFixed(expense)} className="text-blue-400 hover:text-blue-300 transition">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => removeFixedExpense(expense.id)} className="text-red-400 hover:text-red-300 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  // Investments Tab
  const InvestmentsTab = () => (
    <div className="space-y-6 pb-32">
      <div className="pt-6 px-4">
        <h1 className="text-white text-2xl font-bold">Investimentos</h1>
      </div>

      {/* Investment Card */}
      <div className="px-4">
        <div className="bg-gradient-to-br from-green-600 via-emerald-600 to-green-700 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
          <div className="relative z-10">
            <p className="text-green-200 text-sm mb-2">Saldo Total</p>
            <p className="text-4xl font-bold mb-6">R$ {totalInvestments.toFixed(2)}</p>
            <div className="flex gap-2">
              <div className="flex-1">
                <p className="text-green-200 text-xs mb-1">Entrada</p>
                <p className="text-sm font-semibold">+R$ 500</p>
              </div>
              <div className="flex-1">
                <p className="text-green-200 text-xs mb-1">Saída</p>
                <p className="text-sm font-semibold">-R$ 0</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Investment Form */}
      <div className="px-4 bg-gradient-to-r from-slate-800 to-slate-700 rounded-2xl p-4 border border-slate-600">
        <h3 className="text-white font-bold mb-3">Registrar Movimento</h3>
        <input 
          type="number" 
          step="0.01" 
          placeholder="Valor" 
          value={newInvestment.value} 
          onChange={(e) => setNewInvestment({ ...newInvestment, value: e.target.value })} 
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 mb-2 transition" 
        />
        <select value={newInvestment.type} onChange={(e) => setNewInvestment({ ...newInvestment, type: e.target.value })} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 mb-2 transition">
          <option value="add">📈 Entrada (Adicionar)</option>
          <option value="remove">📉 Saída (Retirar)</option>
        </select>
        <select value={newInvestment.reflectOnSalary} onChange={(e) => setNewInvestment({ ...newInvestment, reflectOnSalary: e.target.value })} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 mb-3 transition">
          <option value="yes">Sim (Deduz do Salário)</option>
          <option value="no">Não (Só Investimento)</option>
        </select>
        <button onClick={handleInvestmentChange} className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition">
          {newInvestment.type === 'add' ? <ArrowUpRight className="w-4 h-4 inline mr-2" /> : <ArrowDownLeft className="w-4 h-4 inline mr-2" />}
          Registrar
        </button>
      </div>
    </div>
  )

  return (
    <div className="bg-slate-950 min-h-screen text-white font-sans">
      {/* Content */}
      <div>
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'pessoal' && <ExpensesTabContent category="Pessoal" categoryLabel="👤 Despesas Pessoais" />}
        {activeTab === 'icar' && <ExpensesTabContent category="iCar" categoryLabel="💼 Despesas iCar" />}
        {activeTab === 'investments' && <InvestmentsTab />}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 px-4 py-3">
        <div className="max-w-md mx-auto flex justify-around items-center">
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center py-2 px-4 rounded-lg transition ${activeTab === 'home' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-slate-300'}`}>
            <Home className="w-6 h-6" />
            <span className="text-xs mt-1">Home</span>
          </button>
          <button onClick={() => setActiveTab('pessoal')} className={`flex flex-col items-center py-2 px-4 rounded-lg transition ${activeTab === 'pessoal' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-slate-300'}`}>
            <span className="text-lg">👤</span>
            <span className="text-xs mt-1">Pessoal</span>
          </button>
          <button onClick={() => setActiveTab('icar')} className={`flex flex-col items-center py-2 px-4 rounded-lg transition ${activeTab === 'icar' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-slate-300'}`}>
            <span className="text-lg">💼</span>
            <span className="text-xs mt-1">iCar</span>
          </button>
          <button onClick={() => setActiveTab('investments')} className={`flex flex-col items-center py-2 px-4 rounded-lg transition ${activeTab === 'investments' ? 'bg-blue-500/20 text-blue-400' : 'text-slate-400 hover:text-slate-300'}`}>
            <TrendingUp className="w-6 h-6" />
            <span className="text-xs mt-1">Invest.</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default App

