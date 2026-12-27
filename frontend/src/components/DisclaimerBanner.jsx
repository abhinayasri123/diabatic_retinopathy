import { AlertTriangle } from 'lucide-react'

const DisclaimerBanner = () => {
  return (
    <div className="bg-white backdrop-blur-md border-b border-[#DCE4EA] text-[#4F5A64] px-4 py-2 flex items-center justify-center text-xs md:text-sm font-medium sticky top-0 z-50 shadow-sm">
      <AlertTriangle className="w-4 h-4 text-[#538BA0] mr-2 flex-shrink-0" />
      <span>AI Clinical Decision Support &mdash; NOT a replacement for professional medical diagnosis. Final decisions must be made by qualified healthcare professionals.</span>
    </div>
  )
}

export default DisclaimerBanner
