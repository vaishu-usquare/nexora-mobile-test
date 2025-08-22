export default function DexnetPage() {
  return (
    <div className="min-h-screen p-4">
      <div className="container mx-auto  space-y-6">
        {/* My Wallet Summary Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-[#315591] mb-4">My Wallet Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Total Personal Orders Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.3457 2.34668H4.23071C5.40071 2.34668 6.32154 3.35418 6.22404 4.51335L5.32487 15.3033C5.1732 17.0692 6.5707 18.5858 8.34736 18.5858H19.8849C21.4449 18.5858 22.8099 17.3075 22.929 15.7584L23.514 7.63335C23.644 5.83502 22.279 4.37251 20.4699 4.37251H6.48404" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M17.7834 24.0135C18.5313 24.0135 19.1375 23.4072 19.1375 22.6593C19.1375 21.9115 18.5313 21.3052 17.7834 21.3052C17.0355 21.3052 16.4292 21.9115 16.4292 22.6593C16.4292 23.4072 17.0355 24.0135 17.7834 24.0135Z" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9.11686 24.0135C9.86475 24.0135 10.471 23.4072 10.471 22.6593C10.471 21.9115 9.86475 21.3052 9.11686 21.3052C8.36898 21.3052 7.7627 21.9115 7.7627 22.6593C7.7627 23.4072 8.36898 24.0135 9.11686 24.0135Z" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9.9292 8.84668H22.9292" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Personal Orders</h3>
                  <p className="text-2xl font-bold text-[#315591]">0.00 USDT</p>
                </div>

              </div>
            </div>

            {/* Available In Wallet Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.3291 14.859C19.8741 15.3032 19.6141 15.9423 19.6791 16.6248C19.7766 17.7948 20.8491 18.6507 22.0191 18.6507H24.0775V19.9398C24.0775 22.1823 22.2466 24.0132 20.0041 24.0132H7.56747C5.32497 24.0132 3.49414 22.1823 3.49414 19.9398V12.649C3.49414 10.4065 5.32497 8.57568 7.56747 8.57568H20.0041C22.2466 8.57568 24.0775 10.4065 24.0775 12.649V14.209H21.8891C21.2825 14.209 20.73 14.4473 20.3291 14.859Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3.49414 13.6241V8.67332C3.49414 7.38415 4.28497 6.23577 5.48747 5.78077L14.0891 2.53077C15.4325 2.0216 16.8733 3.0183 16.8733 4.45913V8.57579" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M25.2245 15.3144V17.5462C25.2245 18.142 24.7479 18.6294 24.1412 18.6511H22.0179C20.8479 18.6511 19.7754 17.7953 19.6779 16.6253C19.6129 15.9428 19.8729 15.3036 20.3279 14.8594C20.7287 14.4478 21.2812 14.2095 21.8879 14.2095H24.1412C24.7479 14.2311 25.2245 14.7186 25.2245 15.3144Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M8.36914 13.1802H15.9525" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Available In Wallet</h3>
                  <p className="text-2xl font-bold text-[#315591]">0.00 USDT</p>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* My Membership Status Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-[#315591] mb-4">My Membership Status</h2>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Total Personal Orders Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.2708 21.1696H8.0875C7.6325 21.1696 7.12334 20.8121 6.97167 20.3787L2.48667 7.83372C1.8475 6.03538 2.595 5.48288 4.13334 6.58788L8.35834 9.61039C9.0625 10.0979 9.86417 9.84872 10.1675 9.05788L12.0742 3.97705C12.6808 2.35205 13.6883 2.35205 14.295 3.97705L16.2017 9.05788C16.505 9.84872 17.3067 10.0979 18 9.61039L21.965 6.78288C23.655 5.56955 24.4675 6.18705 23.7742 8.14788L19.3975 20.4004C19.235 20.8121 18.7258 21.1696 18.2708 21.1696Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7.2207 24.4414H19.1374" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.4707 15.7744H15.8874" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Personal Orders</h3>
                  <p className="text-2xl font-bold text-[#315591]">0,00 USDT</p>
                </div>

              </div>
            </div>

            {/* Current Rank Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21.3009 10.3577C21.3009 11.9286 20.8351 13.3694 20.0334 14.5719C18.8634 16.3053 17.0109 17.5294 14.8551 17.8436C14.4868 17.9086 14.1076 17.9411 13.7176 17.9411C13.3276 17.9411 12.9484 17.9086 12.5801 17.8436C10.4243 17.5294 8.57178 16.3053 7.40178 14.5719C6.60011 13.3694 6.13428 11.9286 6.13428 10.3577C6.13428 6.16525 9.52511 2.77441 13.7176 2.77441C17.9101 2.77441 21.3009 6.16525 21.3009 10.3577Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M23.7388 20.6172L21.9513 21.0397C21.5504 21.1372 21.2363 21.4405 21.1496 21.8414L20.7704 23.4339C20.5646 24.3005 19.4596 24.5605 18.8854 23.878L13.7179 17.9413L8.55044 23.8888C7.97627 24.5713 6.87127 24.3113 6.66544 23.4447L6.28627 21.8522C6.18877 21.4513 5.87461 21.1372 5.48461 21.0505L3.69711 20.628C2.87377 20.433 2.58127 19.4038 3.17711 18.808L7.40211 14.583C8.57211 16.3163 10.4246 17.5405 12.5804 17.8547C12.9488 17.9197 13.3279 17.9522 13.7179 17.9522C14.1079 17.9522 14.4871 17.9197 14.8554 17.8547C17.0113 17.5405 18.8638 16.3163 20.0338 14.583L24.2588 18.808C24.8546 19.393 24.5621 20.4222 23.7388 20.6172Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M14.3459 7.08641L14.9851 8.36473C15.0717 8.53807 15.2992 8.71141 15.5051 8.74391L16.6642 8.9389C17.4009 9.05806 17.5742 9.59974 17.0434 10.1306L16.1442 11.0297C15.9926 11.1814 15.9059 11.4739 15.9601 11.6906L16.2201 12.8064C16.4259 13.6839 15.9601 14.0306 15.1801 13.5647L14.0967 12.9256C13.9017 12.8064 13.5767 12.8064 13.3817 12.9256L12.2984 13.5647C11.5184 14.0197 11.0526 13.6839 11.2584 12.8064L11.5184 11.6906C11.5617 11.4847 11.4859 11.1814 11.3342 11.0297L10.4351 10.1306C9.90425 9.59974 10.0776 9.0689 10.8142 8.9389L11.9734 8.74391C12.1684 8.71141 12.3959 8.53807 12.4826 8.36473L13.1217 7.08641C13.4359 6.39307 13.9992 6.39307 14.3459 7.08641Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Current Rank</h3>
                  <p className="text-2xl font-bold text-[#315591]">0</p>
                </div>

              </div>
            </div>

            {/* Qualified Rank Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.8405 10.3577C20.8405 11.9286 20.3747 13.3694 19.573 14.5719C18.403 16.3053 16.5505 17.5294 14.3947 17.8436C14.0263 17.9086 13.6472 17.9411 13.2572 17.9411C12.8672 17.9411 12.488 17.9086 12.1197 17.8436C9.96383 17.5294 8.11133 16.3053 6.94133 14.5719C6.13966 13.3694 5.67383 11.9286 5.67383 10.3577C5.67383 6.16525 9.06466 2.77441 13.2572 2.77441C17.4497 2.77441 20.8405 6.16525 20.8405 10.3577Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M23.2783 20.6172L21.4908 21.0397C21.09 21.1372 20.7758 21.4405 20.6892 21.8414L20.31 23.4339C20.1042 24.3005 18.9992 24.5605 18.425 23.878L13.2575 17.9413L8.08999 23.8888C7.51582 24.5713 6.41082 24.3113 6.20499 23.4447L5.82582 21.8522C5.72832 21.4513 5.41416 21.1372 5.02416 21.0505L3.23666 20.628C2.41332 20.433 2.12082 19.4038 2.71666 18.808L6.94166 14.583C8.11166 16.3163 9.96416 17.5405 12.12 17.8547C12.4883 17.9197 12.8675 17.9522 13.2575 17.9522C13.6475 17.9522 14.0267 17.9197 14.395 17.8547C16.5508 17.5405 18.4033 16.3163 19.5733 14.583L23.7983 18.808C24.3942 19.393 24.1017 20.4222 23.2783 20.6172Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13.8855 7.08641L14.5246 8.36473C14.6113 8.53807 14.8388 8.71141 15.0446 8.74391L16.2038 8.9389C16.9405 9.05806 17.1138 9.59974 16.583 10.1306L15.6838 11.0297C15.5321 11.1814 15.4455 11.4739 15.4996 11.6906L15.7596 12.8064C15.9655 13.6839 15.4996 14.0306 14.7196 13.5647L13.6363 12.9256C13.4413 12.8064 13.1163 12.8064 12.9213 12.9256L11.838 13.5647C11.058 14.0197 10.5921 13.6839 10.798 12.8064L11.058 11.6906C11.1013 11.4847 11.0255 11.1814 10.8738 11.0297L9.97463 10.1306C9.4438 9.59974 9.61713 9.0689 10.3538 8.9389L11.513 8.74391C11.708 8.71141 11.9355 8.53807 12.0221 8.36473L12.6613 7.08641C12.9755 6.39307 13.5388 6.39307 13.8855 7.08641Z" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Qualified Rank</h3>
                  <p className="text-2xl font-bold text-[#315591]">0</p>
                </div>

              </div>
            </div>
          </div>

          {/* Navigation/Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            <button className="px-4 py-2 bg-[#315591] text-white rounded-full text-sm font-medium shadow-md">
              Super Node
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-300 transition-colors">
              Travel
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-300 transition-colors">
              BigWhale
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-300 transition-colors">
              Trading
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-300 transition-colors">
              Payment
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-300 transition-colors">
              Gaming
            </button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-300 transition-colors">
              Staking
            </button>
          </div>
        </div>

        {/* My Super Node Summary Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-[#315591] mb-4">My Super Node Summary</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Orders Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.3457 2.27051H4.23071C5.40071 2.27051 6.32154 3.27801 6.22404 4.43717L5.32487 15.2272C5.1732 16.993 6.5707 18.5097 8.34736 18.5097H19.8849C21.4449 18.5097 22.8099 17.2313 22.929 15.6822L23.514 7.55718C23.644 5.75885 22.279 4.29634 20.4699 4.29634H6.48404" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M17.7834 23.9373C18.5313 23.9373 19.1375 23.3311 19.1375 22.5832C19.1375 21.8353 18.5313 21.229 17.7834 21.229C17.0355 21.229 16.4292 21.8353 16.4292 22.5832C16.4292 23.3311 17.0355 23.9373 17.7834 23.9373Z" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9.11686 23.9373C9.86475 23.9373 10.471 23.3311 10.471 22.5832C10.471 21.8353 9.86475 21.229 9.11686 21.229C8.36898 21.229 7.7627 21.8353 7.7627 22.5832C7.7627 23.3311 8.36898 23.9373 9.11686 23.9373Z" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9.9292 8.77051H22.9292" stroke="#6FA8C4" strokeWidth="1.8" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Orders</h3>
                  <p className="text-2xl font-bold text-[#315591]">0,00 USDT</p>
                </div>

              </div>
            </div>

            {/* Total Node ON Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24.5524 14.1872V9.85384C24.5524 4.43717 22.3857 2.27051 16.9691 2.27051H10.4691C5.05241 2.27051 2.88574 4.43717 2.88574 9.85384V16.3538C2.88574 21.7705 5.05241 23.9372 10.4691 23.9372H14.8024" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M24.5524 14.1872V9.85384C24.5524 4.43717 22.3857 2.27051 16.9691 2.27051H10.4691C5.05241 2.27051 2.88574 4.43717 2.88574 9.85384V16.3538C2.88574 21.7705 5.05241 23.9372 10.4691 23.9372H14.8024" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M24.5524 14.1872V9.85384C24.5524 4.43717 22.3857 2.27051 16.9691 2.27051H10.4691C5.05241 2.27051 2.88574 4.43717 2.88574 9.85384V16.3538C2.88574 21.7705 5.05241 23.9372 10.4691 23.9372H14.8024" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M18.0527 21.153L19.7644 22.8538L23.4694 18.5205" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M8.30273 11.479V14.729" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13.7192 11.479V14.729" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M19.1357 11.479V14.729" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>


                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Node ON</h3>
                  <p className="text-2xl font-bold text-[#315591]">0.00</p>
                </div>

              </div>
            </div>

            {/* Total Node OFF Card */}
            <div className="bg-white/60 backdrop-blur-md p-6 rounded-xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center">
                  <svg width="27" height="27" viewBox="0 0 27 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.9253 22.605L22.7603 18.77" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M22.7603 22.605L18.9253 18.77" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M7.84277 11.479V14.729" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M13.2593 11.479V14.729" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M18.6758 11.479V14.729" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M24.0924 14.1872V9.85384C24.0924 4.43717 21.9258 2.27051 16.5091 2.27051H10.0091C4.59245 2.27051 2.42578 4.43717 2.42578 9.85384V16.3538C2.42578 21.7705 4.59245 23.9372 10.0091 23.9372H14.3424" stroke="#6FA8C4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                </div>
                <div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">Total Node OFF</h3>
                  <p className="text-2xl font-bold text-[#315591]">0</p>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
