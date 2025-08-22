

import Image from "next/image";
import Link from "next/link";

export default function TermsConditionsPage() {
  return (
    <div
      className="min-h-screen">
      <div className="container mx-auto">
        <div className="header-signin py-4">
          <Link href="/" className="flex items-center">
            <Image src="/images/sign-logo.png" alt="Logo" width={120} height={40} />
          </Link>
        </div>
        <div className="flex items-center justify-center h-screen">
          <div className="bg-white/10 backdrop-blur-md p-10 rounded-xl shadow-lg w-[700px] text-white" style={{ boxShadow: '0px 0px 24px 0px #00000073' }}>
            <h2 className="text-4xl font-bold mb-4 text-center">Terms & Conditions</h2>
            <h6 className="text-center text-lg text-white font-semibold mb-6">
              In order to register your account, we will need you to read and agree with our terms & conditions. Scroll down.
            </h6>
            <hr />

            <div className="text-xs text-center text-white uppercase mb-1 tracking-wide mt-6">
              Independent Distributor Terms and Conditions and Policies and Procedures
            </div>
            <div className="text-xs text-center text-white mb-4">June 2025</div>

            <div className="h-48 overflow-y-auto scrollbar-hide  text-center text-sm text-white mb-4 space-y-3">
              <p>
                These Terms and Conditions govern the business relationship between an Affiliate Marketing Company, operating
                under the brand nexora (herein referred to as “nexora” and/or “COMPANY”) and you. The nexora platform, is
                available at the direct web link backoffice.nexora.global (hereinafter: “site”), and is managed by nexora, LLC.
                Please read these Terms carefully before using the services described herein and make sure you understand everything.
              </p>
              <p>
                By accessing or using our website or platform, you expressly acknowledge and agree to be bound by our Company
                Terms. You further agree that compliance with these Terms is a condition of receiving and using a referral link.
                If you do not agree to any part of these Terms, you must immediately discontinue any promotional activities.
                However, any activities conducted prior to such discontinuation shall remain fully...
              </p>
            </div>

            <div className="flex justify-center mb-4">
              <button className="cursor-pointer w-auto py-2 px-8 rounded-full bg-white font-bold">
                <span className="bg-gradient-to-r from-[#315591] via-[#315591] to-[#3A96C8] bg-clip-text text-transparent">
                  Accept
                </span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
