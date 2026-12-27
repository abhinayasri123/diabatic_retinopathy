import { useState, useEffect } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  Play, Activity, Server, Database, CheckCircle2, AlertTriangle, Cpu, Layers, HardDrive, RefreshCw
} from 'lucide-react'
import { getFLStatus, startFLSimulation, getFLComparison } from '../api/federated'
import toast from 'react-hot-toast'

const FLDashboard = () => {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [comparison, setComparison] = useState(null)
  const [rounds, setRounds] = useState(3)
  const [localEpochs, setLocalEpochs] = useState(1)
  const [batchSize, setBatchSize] = useState(16)

  const fetchStatus = async () => {
    try {
      const res = await getFLStatus()
      setStatus(res)
      if (res?.results && Object.keys(res.results).length > 0) {
        setComparison(res.results)
      }
    } catch (err) {
      console.error('Error fetching FL status:', err)
    }
  }

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 2500)
    return () => clearInterval(interval)
  }, [])

  const handleStart = async (e) => {
    e?.preventDefault()
    setLoading(true)
    try {
      const res = await startFLSimulation({
        rounds: Number(rounds),
        clients: 3,
        local_epochs: Number(localEpochs),
        batch_size: Number(batchSize),
        lr: 0.0001
      })
      toast.success(res?.message || 'Federated simulation initiated')
      await fetchStatus()
    } catch (err) {
      const detail = err.response?.data?.detail || err.message || 'Failed to start simulation'
      toast.error(detail)
    } finally {
      setLoading(false)
    }
  }

  const isRunning = Boolean(status?.running || status?.is_running)
  const history = status?.metrics_history || []
  const datasetInfo = status?.dataset_info
  const hospitalNodes = status?.hospital_nodes || status?.clients || {}
  const results = status?.results || comparison || {}
  const centralized = results?.centralized
  const federated = results?.federated || results?.federated_final

  return (
    <div className="space-y-6">
      {/* Simulation Accuracy & Methodology Notice */}
      <div className="p-3.5 glass-card rounded-xl text-xs text-[#4F5A64] flex items-start space-x-3 border border-[#6FA3B6]/40">
        <Server className="w-5 h-5 text-[#538BA0] flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#1F2A33]">REPRODUCIBLE SIMULATION ENVIRONMENT: </span>
          This module executes real PyTorch training and Federated Averaging (FedAvg) aggregation partitioned across local hospital nodes. Model weights are trained and exchanged locally without transmitting raw fundus images. Checkpoint persistence safeguards prevent automated overwrites of the verified production screening model.
        </div>
      </div>

      {/* Simulation Header & Live Control Panel */}
      <div className="glass-card p-6 rounded-xl border border-[#6FA3B6]/40 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#538BA0]/20 pb-5 mb-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#1F2A33] tracking-tight">Federated Learning Simulation Controller</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 border ${
                isRunning 
                  ? 'bg-[#FEF4DF] text-[#9A5B06] border-[#F6D89B] animate-pulse' 
                  : status?.current_phase === 'Completed'
                  ? 'bg-[#E3F3EE] text-[#1D6E56] border-[#B7E0D3]'
                  : 'bg-[#F4F7F9] text-[#538BA0] border-[#6FA3B6]/50'
              }`}>
                {isRunning ? 'TRAINING IN PROGRESS' : status?.current_phase === 'Completed' ? 'COMPLETED' : 'IDLE'}
              </span>
            </div>
            <p className="text-[#4F5A64] text-xs sm:text-sm mt-1">
              Multi-node FedAvg training with PyTorch CNN on partitioned retinal fundus images
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={fetchStatus}
              title="Refresh Status"
              className="p-2 border border-[#6FA3B6]/50 rounded-lg hover:bg-[#F4F7F9] text-[#538BA0] transition"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleStart}
              disabled={isRunning || loading || datasetInfo?.found === false}
              className="flex items-center px-5 py-2.5 bg-primary-600 text-[#1F2A33] font-semibold text-sm rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition whitespace-nowrap"
            >
              {isRunning ? (
                <>
                  <Activity className="w-4 h-4 mr-2 animate-pulse text-[#538BA0]" />
                  Running Round {status?.current_round || 1}/{status?.total_rounds || rounds}...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2 text-[#538BA0]" />
                  Start Real FL Training
                </>
              )}
            </button>
          </div>
        </div>

        {/* Real Training Parameters Form */}
        <form onSubmit={handleStart} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="flex flex-col justify-between">
            <label className="block text-xs font-semibold text-[#4F5A64] uppercase tracking-wider mb-1.5">Communication Rounds</label>
            <input
              type="number"
              min="1"
              max="10"
              value={rounds}
              onChange={(e) => setRounds(e.target.value)}
              disabled={isRunning}
              className="w-full h-[38px] px-3 py-2 bg-[#F4F7F9] border border-[#6FA3B6]/40 rounded-lg text-[#1F2A33] focus:border-[#3373A5] disabled:opacity-50 text-sm"
            />
          </div>
          <div className="flex flex-col justify-between">
            <label className="block text-xs font-semibold text-[#4F5A64] uppercase tracking-wider mb-1.5">Local Epochs / Round</label>
            <input
              type="number"
              min="1"
              max="5"
              value={localEpochs}
              onChange={(e) => setLocalEpochs(e.target.value)}
              disabled={isRunning}
              className="w-full h-[38px] px-3 py-2 bg-[#F4F7F9] border border-[#6FA3B6]/40 rounded-lg text-[#1F2A33] focus:border-[#3373A5] disabled:opacity-50 text-sm"
            />
          </div>
          <div className="flex flex-col justify-between">
            <label className="block text-xs font-semibold text-[#4F5A64] uppercase tracking-wider mb-1.5">Batch Size</label>
            <input
              type="number"
              min="4"
              max="64"
              step="4"
              value={batchSize}
              onChange={(e) => setBatchSize(e.target.value)}
              disabled={isRunning}
              className="w-full h-[38px] px-3 py-2 bg-[#F4F7F9] border border-[#6FA3B6]/40 rounded-lg text-[#1F2A33] focus:border-[#3373A5] disabled:opacity-50 text-sm"
            />
          </div>
          <div className="flex flex-col justify-between">
            <label className="block text-xs font-semibold text-[#4F5A64] uppercase tracking-wider mb-1.5">Aggregation Algorithm</label>
            <div className="w-full h-[38px] px-3 py-2 bg-[#E9F2F6]/90 border border-[#538BA0]/20 rounded-lg text-[#538BA0] font-mono text-xs flex items-center justify-between">
              <span className="font-bold">FedAvg</span>
              <span className="text-[11px] text-[#4F5A64]">&Sigma;(n_k/N)&middot;W_k</span>
            </div>
          </div>
        </form>

        {/* Live Execution Phase Banner */}
        {isRunning && (
          <div className="mt-4 p-3.5 bg-[#F4F7F9] border border-[#6FA3B6]/60 rounded-xl flex items-center gap-3 text-[#1F2A33] text-sm overflow-hidden">
            <Activity className="w-5 h-5 text-[#538BA0] animate-spin flex-shrink-0" />
            <div className="min-w-0 flex-1 break-words">
              <span className="font-semibold text-[#538BA0]">Current Phase: </span>
              <span className="text-[#1F2A33]">{status?.current_phase || 'Synchronizing hospital nodes...'}</span>
            </div>
          </div>
        )}

        {status?.error && (
          <div className="mt-4 p-3.5 bg-[#FCEAE9] border border-[#F4C4C0] rounded-xl flex items-center gap-2 text-[#B42318] text-sm">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 text-[#B42318]" />
            <span className="break-words">{status.error}</span>
          </div>
        )}
      </div>

      {/* Dataset & Hardware Verification Card */}
      <div className="glass-card p-4 rounded-xl text-xs text-[#4F5A64] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border border-[#6FA3B6]/40">
        <div className="flex items-start gap-2.5 min-w-0">
          <HardDrive className="w-4 h-4 text-[#538BA0] flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1 break-all overflow-wrap-anywhere">
            <strong className="text-[#1F2A33] block">Dataset Path:</strong>
            <span className="text-[11px] font-mono">{datasetInfo?.path || 'Configured via APTOS_DATA_DIR'}</span>
          </div>
        </div>
        <div className="flex items-start gap-2.5 min-w-0">
          <Database className="w-4 h-4 text-[#538BA0] flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <strong className="text-[#1F2A33] block">Total Images:</strong>
            <span>{datasetInfo?.total_images ?? 'Detecting...'} ({datasetInfo?.train_samples || 0} train / {datasetInfo?.test_samples || 0} test)</span>
          </div>
        </div>
        <div className="flex items-start gap-2.5 min-w-0">
          <Cpu className="w-4 h-4 text-[#538BA0] flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <strong className="text-[#1F2A33] block">Compute Device:</strong>
            <span>{status?.device || 'CPU'}</span>
          </div>
        </div>
        <div className="flex items-start gap-2.5 min-w-0">
          <CheckCircle2 className="w-4 h-4 text-[#1D6E56] flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <strong className="text-[#1F2A33] block">Classes:</strong>
            <span>5 (0: No DR &rarr; 4: Proliferative DR)</span>
          </div>
        </div>
      </div>

      {/* Hospital Partition Nodes Grid */}
      <div>
        <h3 className="text-lg font-bold text-[#1F2A33] mb-3 flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#538BA0]" />
          Simulated Hospital Client Nodes (Real Data Partitions)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((clientNum) => {
            const key = `client_${clientNum}`
            const node = hospitalNodes[key]
            const isNodeActive = isRunning && node?.status === 'Training...'

            return (
              <div
                key={clientNum}
                className={`glass-card p-5 rounded-xl border transition-all ${
                  isNodeActive 
                    ? 'border-[#538BA0] shadow-[0_0_20px_rgba(40,229,242,0.3)] ring-1 ring-[#538BA0]' 
                    : 'border-[#6FA3B6]/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[#538BA0]/20">
                  <div className="flex items-center text-sm font-bold text-[#1F2A33]">
                    <Database className="w-4 h-4 mr-2 text-[#538BA0] flex-shrink-0" />
                    <span>Hospital {clientNum} Node</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap border ${
                    node?.status === 'Training...' 
                      ? 'bg-[#FEF4DF] text-[#9A5B06] border-[#F6D89B] animate-pulse'
                      : node?.status === 'Completed'
                      ? 'bg-[#E3F3EE] text-[#1D6E56] border-[#B7E0D3]'
                      : 'bg-[#F4F7F9] text-[#4F5A64] border-[#538BA0]/20'
                  }`}>
                    {node?.status || (isRunning ? 'Waiting' : 'Standby')}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-[#538BA0]/10 text-[#4F5A64]">
                    <span>Local Data Size:</span>
                    <strong className="text-[#1F2A33]">
                      {node?.data_size != null ? `${node.data_size} images` : '---'}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#538BA0]/10 text-[#4F5A64]">
                    <span>Last Local Accuracy:</span>
                    <strong className="text-[#538BA0]">
                      {node?.accuracy != null ? `${(node.accuracy * 100).toFixed(1)}%` : '---'}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 text-[#4F5A64]">
                    <span>Local Macro F1:</span>
                    <strong className="text-[#538BA0]">
                      {node?.f1 != null ? (node.f1).toFixed(3) : '---'}
                    </strong>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Global Model Performance Across Rounds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-xl border border-[#6FA3B6]/40">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <div>
              <h3 className="text-lg font-bold text-[#1F2A33]">Global Model Accuracy vs. Communication Rounds</h3>
              <p className="text-xs text-[#4F5A64]">Evaluated on independent held-out retinal test split after FedAvg weight aggregation</p>
            </div>
            {history.length > 0 && (
              <span className="text-xs font-semibold px-2.5 py-1 bg-[#EEF3F6] text-[#538BA0] rounded-lg border border-[#6FA3B6]/50">
                Latest: {(history[history.length - 1].global_accuracy * 100).toFixed(1)}%
              </span>
            )}
          </div>

          {history.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(40, 229, 242, 0.15)" />
                  <XAxis 
                    dataKey="round" 
                    stroke="#4F5A64"
                    tick={{ fill: '#4F5A64', fontSize: 11 }}
                    label={{ value: 'Round', position: 'insideBottom', offset: -5, fill: '#4F5A64', fontSize: 11 }} 
                  />
                  <YAxis 
                    domain={[0, 1.0]} 
                    stroke="#4F5A64"
                    tick={{ fill: '#4F5A64', fontSize: 11 }}
                    tickFormatter={v => `${(v * 100).toFixed(0)}%`} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(6, 20, 38, 0.95)', borderColor: 'rgba(40, 229, 242, 0.3)', borderRadius: '8px', color: '#1F2A33' }}
                    formatter={(value, name) => [
                      name === 'global_accuracy' 
                        ? `${(value * 100).toFixed(2)}%` 
                        : typeof value === 'number' ? value.toFixed(3) : value,
                      name === 'global_accuracy' ? 'Global Accuracy' : 'Global Loss'
                    ]} 
                  />
                  <Legend wrapperStyle={{ color: '#1F2A33', paddingTop: '8px' }} />
                  <Line 
                    type="monotone" 
                    dataKey="global_accuracy" 
                    stroke="#538BA0" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#538BA0' }} 
                    name="Global Accuracy" 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="global_loss" 
                    stroke="#9A5B06" 
                    strokeWidth={2} 
                    strokeDasharray="4 4" 
                    dot={{ r: 3, fill: '#9A5B06' }} 
                    name="Global Loss" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-[#4F5A64] bg-[#E9F2F6]/40 rounded-lg border border-dashed border-[#6FA3B6]/40">
              <Activity className="w-8 h-8 mb-2 text-[#538BA0]/60 animate-pulse" />
              <p className="text-sm font-medium">No round metrics available yet.</p>
              <p className="text-xs text-[#4F5A64]/70 mt-1">Click &quot;Start Real FL Training&quot; to begin simulation.</p>
            </div>
          )}
        </div>

        {/* Round Summary Card */}
        <div className="glass-card p-6 rounded-xl border border-[#6FA3B6]/40 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#1F2A33] mb-2">Latest Federated Evaluation</h3>
            <p className="text-xs text-[#4F5A64] mb-4">Real test metrics computed on held-out fundus dataset</p>

            {history.length > 0 ? (
              <div className="space-y-3">
                <div className="bg-[#E9F2F6]/60 p-3 rounded-lg flex justify-between items-center border border-[#538BA0]/15">
                  <span className="text-xs text-[#4F5A64] font-medium">Test Accuracy</span>
                  <span className="text-base font-bold text-[#538BA0]">
                    {(history[history.length - 1].global_accuracy * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="bg-[#E9F2F6]/60 p-3 rounded-lg flex justify-between items-center border border-[#538BA0]/15">
                  <span className="text-xs text-[#4F5A64] font-medium">Quadratic Weighted Kappa (QWK)</span>
                  <span className="text-base font-bold text-[#1F2A33]">
                    {history[history.length - 1].global_qwk != null 
                      ? Number(history[history.length - 1].global_qwk).toFixed(3) 
                      : '---'}
                  </span>
                </div>
                <div className="bg-[#E9F2F6]/60 p-3 rounded-lg flex justify-between items-center border border-[#538BA0]/15">
                  <span className="text-xs text-[#4F5A64] font-medium">Macro F1 Score</span>
                  <span className="text-base font-bold text-[#1F2A33]">
                    {history[history.length - 1].global_f1 != null 
                      ? Number(history[history.length - 1].global_f1).toFixed(3) 
                      : '---'}
                  </span>
                </div>
                <div className="bg-[#E9F2F6]/60 p-3 rounded-lg flex justify-between items-center border border-[#538BA0]/15">
                  <span className="text-xs text-[#4F5A64] font-medium">Macro Precision</span>
                  <span className="text-base font-bold text-[#1F2A33]">
                    {history[history.length - 1].global_precision != null 
                      ? Number(history[history.length - 1].global_precision).toFixed(3) 
                      : '---'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-[#4F5A64]/70">
                Awaiting first communication round results
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#538BA0]/15 text-xs text-[#4F5A64]">
            Saved model checkpoint:{' '}
            <code className="text-[#538BA0] font-mono break-all">models/federated_global_model.pth</code>
          </div>
        </div>
      </div>

      {/* Genuine Centralized vs. Federated Experimental Comparison */}
      <div className="glass-card p-6 rounded-xl border border-[#6FA3B6]/40">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-[#1F2A33]">Genuine Centralized vs. Federated Learning Comparison</h3>
          <p className="text-xs text-[#4F5A64]">
            Direct experimental evaluation comparing centralized baseline (pooled dataset) against federated FedAvg aggregation on identical held-out test split
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[620px]">
            <thead className="text-xs text-[#4F5A64] bg-[#E9F2F6]/80 uppercase border-y border-[#538BA0]/20">
              <tr>
                <th className="px-4 py-3">Training Paradigm</th>
                <th className="px-4 py-3">Data Location</th>
                <th className="px-4 py-3">Test Accuracy</th>
                <th className="px-4 py-3">Macro F1</th>
                <th className="px-4 py-3">QWK Score</th>
                <th className="px-4 py-3">Privacy Guarantee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#538BA0]/10">
              <tr className="hover:bg-[#EAF2F6]/30 transition-colors">
                <td className="px-4 py-3 font-medium text-[#1F2A33] flex items-center">
                  <Server className="w-4 h-4 mr-2 text-[#538BA0]" />
                  Centralized Baseline (Pooled)
                </td>
                <td className="px-4 py-3 text-[#4F5A64]">Centralized Server</td>
                <td className="px-4 py-3 font-semibold text-[#1F2A33]">
                  {centralized?.accuracy != null ? `${(centralized.accuracy * 100).toFixed(1)}%` : 'Not evaluated yet'}
                </td>
                <td className="px-4 py-3 text-[#4F5A64]">
                  {centralized?.f1 != null ? Number(centralized.f1).toFixed(3) : '---'}
                </td>
                <td className="px-4 py-3 text-[#4F5A64]">
                  {centralized?.qwk != null ? Number(centralized.qwk).toFixed(3) : '---'}
                </td>
                <td className="px-4 py-3 text-[#9A5B06] text-xs font-medium">
                  None (Full dataset uploaded to central server)
                </td>
              </tr>
              <tr className="bg-[#EEF3F6]/25 hover:bg-[#EAF2F6]/40 transition-colors">
                <td className="px-4 py-3 font-medium text-[#538BA0] flex items-center">
                  <Activity className="w-4 h-4 mr-2 text-[#538BA0]" />
                  Federated Learning (FedAvg)
                </td>
                <td className="px-4 py-3 text-[#4F5A64]">3 Local Hospital Partitions</td>
                <td className="px-4 py-3 font-semibold text-[#538BA0]">
                  {federated?.accuracy != null ? `${(federated.accuracy * 100).toFixed(1)}%` : 'Not evaluated yet'}
                </td>
                <td className="px-4 py-3 text-[#4F5A64]">
                  {federated?.f1 != null ? Number(federated.f1).toFixed(3) : '---'}
                </td>
                <td className="px-4 py-3 text-[#4F5A64]">
                  {federated?.qwk != null ? Number(federated.qwk).toFixed(3) : '---'}
                </td>
                <td className="px-4 py-3 text-[#1D6E56] text-xs font-medium">
                  High (Raw images remain on local hospital nodes)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 p-3 bg-[#E9F2F6]/60 rounded-lg text-xs text-[#4F5A64] border border-[#538BA0]/20">
          <strong className="text-[#538BA0]">Academic Observation:</strong> Federated learning allows multiple institutions to collaboratively train an ophthalmology diagnostic model without centralizing sensitive retinal fundus images, achieving performance competitive with centralized training while preserving institutional data privacy.
        </div>
      </div>
    </div>
  )
}

export default FLDashboard
