import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, FileImage, CheckSquare, Activity, ArrowRight, 
  Clock, ShieldCheck, Sparkles, TrendingUp
} from 'lucide-react'
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip 
} from 'recharts'
import { getPredictions } from '../api/predictions'
import { getDashboardStats } from '../api/analytics'
import { useAuth } from '../context/AuthContext'

const Dashboard = () => {
  const { user } = useAuth()
  const [predictions, setPredictions] = useState([])
  const [stats, setStats] = useState({
    total_patients: 0,
    total_predictions: 0,
    pending_reviews: 0,
    completed_reviews: 0,
    agreement_rate: 0,
    class_distribution: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getDashboardStats(),
      getPredictions(0, 8)
    ]).then(([statsRes, predsRes]) => {
      if (statsRes) {
        setStats(statsRes)
      }
      setPredictions(Array.isArray(predsRes) ? predsRes : predsRes.items || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  // Restrained Midnight Ivory chart palette: sage, soft ivory, warm grey, restrained amber, restrained crimson
  const CHART_COLORS = ['#538BA0', '#3373A5', '#4F5A64', '#D97706', '#DC2626']

  return (
    <div className="space-y-6 pb-10">
      {/* ── Welcome Section ── */}
      <div className="bg-white backdrop-blur-md p-6 rounded-xl border border-[#DCE4EA] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EEF3F6] text-[#538BA0] border border-[#DCE4EA] mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#538BA0]"></span>
            <span>Diabetic Retinopathy Screening Portal &bull; Session Active</span>
          </div>
          <h1 className="text-2xl font-bold text-[#1F2A33] tracking-tight">
            Welcome back{user?.full_name ? `, ${user.full_name}` : user?.email ? `, ${user.email.split('@')[0]}` : ''}
          </h1>
          <p className="text-xs text-[#4F5A64] mt-1">
            Clinical decision-support suite powered by EfficientNet-B3 with dual-stage retinal validation and Grad-CAM explainability.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            to="/screening/new"
            className="inline-flex items-center px-4 py-2 bg-[#3373A5] hover:bg-[#265D88] text-white rounded-lg text-xs font-semibold transition-colors"
          >
            New Screening <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-white" />
          </Link>
        </div>
      </div>

      {/* ── 4 Stat Cards (#FFFFFF, Border #DCE4EA) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Patients */}
        <div className="bg-white backdrop-blur-md p-5 rounded-xl border border-[#DCE4EA] flex items-center justify-between transition-colors hover:border-[#6FA3B6]/60">
          <div>
            <p className="text-[11px] font-semibold text-[#75828E] uppercase tracking-wider">Total Patients</p>
            <p className="text-2xl font-bold text-[#1F2A33] mt-1">{stats.total_patients}</p>
            <p className="text-[11px] text-[#75828E] mt-0.5">Registered in database</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#EEF3F6] border border-[#DCE4EA] flex items-center justify-center text-[#538BA0]">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Total Screenings */}
        <div className="bg-white backdrop-blur-md p-5 rounded-xl border border-[#DCE4EA] flex items-center justify-between transition-colors hover:border-[#6FA3B6]/60">
          <div>
            <p className="text-[11px] font-semibold text-[#75828E] uppercase tracking-wider">Total Screenings</p>
            <p className="text-2xl font-bold text-[#1F2A33] mt-1">{stats.total_predictions}</p>
            <p className="text-[11px] text-[#75828E] mt-0.5">AI evaluations executed</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#EEF3F6] border border-[#DCE4EA] flex items-center justify-center text-[#538BA0]">
            <FileImage className="w-5 h-5" />
          </div>
        </div>

        {/* Pending Reviews */}
        <div className="bg-white backdrop-blur-md p-5 rounded-xl border border-[#DCE4EA] flex items-center justify-between transition-colors hover:border-[#6FA3B6]/60">
          <div>
            <p className="text-[11px] font-semibold text-[#75828E] uppercase tracking-wider">Pending Reviews</p>
            <p className="text-2xl font-bold text-[#9A5B06] mt-1">{stats.pending_reviews}</p>
            <p className="text-[11px] text-[#75828E] mt-0.5">Awaiting clinician review</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#EEF3F6] border border-[#DCE4EA] flex items-center justify-center text-[#9A5B06]">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Model Performance & Clinician Agreement */}
        <div className="bg-white backdrop-blur-md p-5 rounded-xl border border-[#DCE4EA] flex items-center justify-between transition-colors hover:border-[#6FA3B6]/60">
          <div>
            <p className="text-[11px] font-semibold text-[#75828E] uppercase tracking-wider">Clinician Agreement</p>
            <p className="text-2xl font-bold text-[#538BA0] mt-1">{stats.agreement_rate}%</p>
            <p className="text-[11px] text-[#75828E] mt-0.5">{stats.completed_reviews} reviews completed</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#EEF3F6] border border-[#DCE4EA] flex items-center justify-center text-[#538BA0]">
            <CheckSquare className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Recent Screenings & Analytics Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Screening Activity Table */}
        <div className="lg:col-span-2 bg-white backdrop-blur-md rounded-xl border border-[#DCE4EA] overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 border-b border-[#DCE4EA] flex justify-between items-center bg-[#F4F7F9]">
              <div>
                <h2 className="text-sm font-semibold text-[#1F2A33]">Recent Screening Activity</h2>
                <p className="text-[11px] text-[#75828E]">Latest evaluated patient encounters</p>
              </div>
              <Link 
                to="/reviews" 
                className="text-xs font-medium text-[#538BA0] hover:text-[#3373A5] flex items-center"
              >
                Review Queue <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[11px] text-[#75828E] bg-[#F4F7F9] uppercase border-b border-[#DCE4EA]">
                  <tr>
                    <th className="px-4 py-3">Patient Code</th>
                    <th className="px-4 py-3">Predicted Class</th>
                    <th className="px-4 py-3">Confidence</th>
                    <th className="px-4 py-3">Review Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE4EA]">
                  {predictions.length > 0 ? predictions.map((pred) => (
                    <tr key={pred.id} className="hover:bg-[#F4F7F9] transition-colors">
                      <td className="px-4 py-3 font-medium text-[#1F2A33]">
                        {pred.patient_code || pred.patient_name || (pred.patient_id ? pred.patient_id.substring(0, 8) : 'PAT-001')}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#1F2A33]">
                          {pred.predicted_label || pred.prediction}
                        </span>
                        <span className="text-[11px] text-[#75828E] ml-1.5">(Class {pred.predicted_class})</span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#538BA0]">
                        {pred.confidence ? `${(pred.confidence * 100).toFixed(1)}%` : '---'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          pred.review_status === 'APPROVED'
                            ? 'bg-[#EAF2F6] text-[#1D6E56] border border-[#6FA3B6]/50'
                            : pred.review_status === 'MODIFIED'
                            ? 'bg-amber-500/15 text-[#9A5B06] border border-[#F6D89B]'
                            : pred.review_status === 'REJECTED'
                            ? 'bg-rose-500/15 text-[#B42318] border border-[#F4C4C0]'
                            : 'bg-[#EEF3F6] text-[#4F5A64] border border-[#DCE4EA]'
                        }`}>
                          {pred.review_status || 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-[#75828E] text-xs">
                        No screening records found in database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-3.5 border-t border-[#DCE4EA] bg-[#EEF3F6]/40 flex justify-between items-center text-xs text-[#75828E]">
            <span>Validated AI classification with Grad-CAM explainability</span>
            <Link to="/screening/new" className="text-[#538BA0] font-semibold hover:text-[#3373A5]">
              Start Screening &rarr;
            </Link>
          </div>
        </div>

        {/* Analytics Chart: DR Severity Distribution */}
        <div className="bg-white backdrop-blur-md p-5 rounded-xl border border-[#DCE4EA] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-semibold text-[#1F2A33]">DR Severity Distribution</h2>
              <span className="text-[10px] font-medium px-2 py-0.5 bg-[#EEF3F6] text-[#538BA0] rounded border border-[#DCE4EA]">ICDR Scale</span>
            </div>
            <p className="text-[11px] text-[#75828E] mb-4">Actual diagnoses recorded in screening database</p>
            
            {stats.class_distribution && stats.class_distribution.some(d => d.value > 0) ? (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.class_distribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      innerRadius={42}
                      paddingAngle={3}
                    >
                      {stats.class_distribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} stroke="#FFFFFF" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE4EA', borderRadius: '6px', color: '#1F2A33', fontSize: '11px' }} 
                      formatter={(value) => [value, 'Patients']} 
                    />
                    <Legend wrapperStyle={{ color: '#1F2A33', fontSize: '11px', paddingTop: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-56 flex flex-col items-center justify-center text-[#75828E] text-xs bg-[#EEF3F6]/50 rounded-lg border border-dashed border-[#DCE4EA]">
                <Activity className="w-6 h-6 mb-2 text-[#538BA0]" />
                <p className="font-medium text-[#1F2A33]">No cases recorded yet.</p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#DCE4EA] text-[10px] text-[#75828E]">
            Based on 5-class International Clinical DR Severity grading scale.
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
