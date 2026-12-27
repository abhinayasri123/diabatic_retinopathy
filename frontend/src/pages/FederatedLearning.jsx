import FLDashboard from '../components/FLDashboard'
import { Network, ShieldCheck, Cpu } from 'lucide-react'

const FederatedLearning = () => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div>
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EEF3F6] text-[#538BA0] border border-[#DCE4EA] mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#538BA0]"></span>
          <span>Federated Learning Network</span>
        </div>
        <h1 className="text-2xl font-bold text-[#1F2A33] mb-1">Federated Learning Hub</h1>
        <p className="text-xs text-[#4F5A64]">
          Privacy-preserving multi-institutional collaborative training for Diabetic Retinopathy screening
        </p>
      </div>

      <FLDashboard />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white backdrop-blur-md p-6 rounded-xl border border-[#DCE4EA] shadow-sm">
          <ShieldCheck className="w-7 h-7 text-[#538BA0] mb-3" />
          <h3 className="text-base font-bold text-[#1F2A33] mb-2">Institutional Privacy Guarantee</h3>
          <p className="text-xs text-[#4F5A64] leading-relaxed">
            Patient retinal images remain isolated within each local hospital node partition. Only model weight updates (tensors) are communicated to the central coordinator during federated rounds.
          </p>
          <div className="mt-3 p-2.5 bg-[#EEF3F6] rounded-lg border border-[#DCE4EA] text-[11px] text-[#75828E]">
            <strong className="text-[#1F2A33]">Privacy Note:</strong> Multi-hospital federated training using partitioned retinal cohorts. No patient health records transfer across institutional boundaries.
          </div>
        </div>

        <div className="bg-white backdrop-blur-md p-6 rounded-xl border border-[#DCE4EA] shadow-sm">
          <Network className="w-7 h-7 text-[#538BA0] mb-3" />
          <h3 className="text-base font-bold text-[#1F2A33] mb-2">Federated Averaging (FedAvg)</h3>
          <p className="text-xs text-[#4F5A64] leading-relaxed mb-3">
            In each communication round, the server aggregates local client weights via sample-weighted parameter averaging:
          </p>
          <div className="bg-[#F4F7F9] border border-[#DCE4EA] text-[#1F2A33] p-2.5 rounded-lg text-xs font-mono">
            W_global = &Sigma; (n_k / N) &middot; W_k
          </div>
          <p className="text-[11px] text-[#75828E] mt-2">
            Where n_k is the number of local fundus images at hospital node k, and N is total training images across all nodes.
          </p>
        </div>

        <div className="bg-white backdrop-blur-md p-6 rounded-xl border border-[#DCE4EA] shadow-sm">
          <Cpu className="w-7 h-7 text-[#538BA0] mb-3" />
          <h3 className="text-base font-bold text-[#1F2A33] mb-2">Model Deployment & Persistence</h3>
          <p className="text-xs text-[#4F5A64] leading-relaxed mb-3">
            The aggregated global checkpoint is saved to <code className="bg-[#F4F7F9] text-[#538BA0] px-1.5 py-0.5 rounded font-mono text-[11px] border border-[#DCE4EA]">models/federated_global_model.pth</code>.
          </p>
          <p className="text-xs text-[#4F5A64] leading-relaxed">
            The trained global model is directly integrated into the clinician inference pipeline for instant screening in the <em>New Screening</em> section.
          </p>
        </div>
      </div>
    </div>
  )
}

export default FederatedLearning
