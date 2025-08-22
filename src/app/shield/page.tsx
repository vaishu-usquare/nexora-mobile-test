import GuardianNodes from "@/components/Shield/GuardianNodes";
import Mannagenodebox from "@/components/Shield/mannage-node-box";
import SuperNodeBenefits from "@/components/Shield/SuperNodeBenefits";

export default function ShieldPage() {
  return (
  
  <div className="container mx-auto pb-20 mobile_container">
      {/* Guardian Video - Autoplay, Loop, Muted */}
      <div className="w-full mb-8">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-auto rounded-lg shadow-lg"
        >
          <source src="/videos/Guardian2.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
      
      <Mannagenodebox />
      <GuardianNodes/>
      <SuperNodeBenefits/>
  </div>
  )
}
