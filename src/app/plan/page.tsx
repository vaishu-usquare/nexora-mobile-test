'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/common/ToastContainer';
import { useAccount, useWalletClient } from 'wagmi';
import { approveUSDTForPackage } from '@/lib/approveUSDT';
import { purchasePackage } from '@/lib/purchaseWithUSDT';
import { PACKAGE_TYPES } from '@/lib/contracts';
import { useWalletCheck } from '@/hooks/useWalletCheck';
import { useOrderCreate, PackageType } from '@/hooks/useOrderCreate';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import { useOrderCancel } from '@/hooks/useOrderCancel';
// import { useNetworkCheck } from '@/hooks/useNetworkCheck';

interface SubscriptionPlan {
  duration: string;
  price: string;
  savings: string | null;
  isPopular: boolean;
  buttonText: string;
  features: string[];
  packageType: string;
}

const Plan = () => {
  const { showSuccess, showError } = useToast();
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedBlockchain] = useState('USTD(BSC)');
  const [showModal, setShowModal] = useState(false);
  const [understandChecked, setUnderstandChecked] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successfulOrder, setSuccessfulOrder] = useState<{
    id: string;
    orderId: string;
    packageName: string;
    amount: string;
    currency: string;
    status: string;
    orderDate: string;
    [key: string]: unknown;
  } | null>(null);

  // API hooks
  const { updateWalletAddress, loading: walletCheckLoading, error: walletCheckError } = useWalletCheck();
  const { createOrder, loading: orderCreateLoading, error: orderCreateError } = useOrderCreate();
  const { subscriptionStatus, loading: subscriptionLoading, error: subscriptionError } = useSubscriptionStatus();
  const { cancelOrder, loading: orderCancelLoading } = useOrderCancel();

  // Trial active state (7-day free trial before any purchase)
  const [isTrialActive, setIsTrialActive] = useState(false);

  // Compute trial status (mirrors TrialCountdown logic but just sets boolean)
  useEffect(() => {
    if (typeof window === 'undefined') return; // safety for SSR
    const computeTrial = () => {
      try {
        const raw = localStorage.getItem('user');
        if (!raw) { setIsTrialActive(false); return; }
        const parsed = JSON.parse(raw);
        const createdAt = parsed?.createdAt || parsed?.user?.createdAt || localStorage.getItem('registrationCreatedAt');
        if (!createdAt) { setIsTrialActive(false); return; }
        const start = new Date(createdAt).getTime();
        if (isNaN(start)) { setIsTrialActive(false); return; }
        const trialMs = 7 * 24 * 60 * 60 * 1000;
        const end = start + trialMs;
        const now = Date.now();
        // Trial is only considered if user has NO paid active subscription
        const activePaid = !!subscriptionStatus?.hasActiveSubscription;
        setIsTrialActive(!activePaid && (end - now) > 0);
      } catch {
        setIsTrialActive(false);
      }
    };
    computeTrial();
    const id = setInterval(computeTrial, 1000);
    return () => clearInterval(id);
  }, [subscriptionStatus?.hasActiveSubscription]);

  // Show error toasts for API errors
  React.useEffect(() => {
    if (walletCheckError) {
      showError(`Wallet check error: ${walletCheckError}`);
    }
  }, [walletCheckError, showError]);

  React.useEffect(() => {
    if (orderCreateError) {
      showError(`Order creation error: ${orderCreateError}`);
    }
  }, [orderCreateError, showError]);

  React.useEffect(() => {
    if (subscriptionError) {
      showError(`Subscription status error: ${subscriptionError}`);
    }
  }, [subscriptionError, showError]);

  const subscriptionPlans: SubscriptionPlan[] = [
    {
      duration: '5 YEAR',
      price: '$149 USDT',
      savings: 'SAVE 39%',
      isPopular: true,
      buttonText: 'Get 5 Year Access',
      packageType: 'FIVE_YEAR',
      features: [
        'Full Bonuses (Team, Matching & Direct Bonus)',
        'Full Access To Back-Office'
      ]
    },
    {
      duration: '3 YEAR',
      price: '$99 USDT',
      savings: 'SAVE 32%',
      isPopular: false,
      buttonText: 'Get 3 Year Access',
      packageType: 'THREE_YEAR',
      features: [
        'Full Bonuses (Team, Matching & Direct Bonus)',
        'Full Access To Back-Office'
      ]
    },
    {
      duration: '1 YEAR',
      price: '$49 USDT',
      savings: null,
      isPopular: false,
      buttonText: 'Get 1 Year Access',
      packageType: 'ONE_YEAR',
      features: [
        'Full Bonuses (Team, Matching & Direct Bonus)',
        'Full Access To Back-Office'
      ]
    }
  ];

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Copy wallet address to clipboard
  const copyWalletAddress = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address);
      showSuccess('Wallet address copied to clipboard!');
    } catch {
      showError('Failed to copy wallet address');
    }
  };

  // Trim wallet address for display
  const trimWalletAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    // Allow multiple subscriptions - remove the restriction
    setSelectedPlan(plan);
    setShowModal(true);
    setCurrentStep(0);
  };

  const handleContinue = () => {
    if (currentStep < 2) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(currentStep + 1);
        setIsAnimating(false);
      }, 800);
    }
  };

  const handleClose = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setShowModal(false);
      setCurrentStep(0);
      setSelectedPlan(null);
      setUnderstandChecked(false);
      setIsProcessing(false);
      setSuccessfulOrder(null);
      setIsAnimating(false);
    }, 800);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep(currentStep - 1);
        setIsAnimating(false);
      }, 800);
    }
  };

  const handlePlanSelection = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
  };

  // Get package type from selected plan
  const getPackageType = (plan: SubscriptionPlan): 0 | 1 | 2 => {
    switch (plan.duration) {
      case '1 YEAR':
        return PACKAGE_TYPES.ONE_YEAR;
      case '3 YEAR':
        return PACKAGE_TYPES.THREE_YEAR;
      case '5 YEAR':
        return PACKAGE_TYPES.FIVE_YEAR;
      default:
        return PACKAGE_TYPES.ONE_YEAR;
    }
  };

  // Get package type for API
  const getPackageTypeForAPI = (plan: SubscriptionPlan): PackageType => {
    switch (plan.duration) {
      case '1 YEAR':
        return 'ONE_YEAR';
      case '3 YEAR':
        return 'THREE_YEAR';
      case '5 YEAR':
        return 'FIVE_YEAR';
      default:
        return 'ONE_YEAR';
    }
  };

  const [showConfirm, setShowConfirm] = useState(false); // new state
  const [showApprovalModal, setShowApprovalModal] = useState(false); // second modal after order creation
  const [pendingOrderRequest, setPendingOrderRequest] = useState<null | { packageType: PackageType; paymentMethod: 'USDT'; walletAddress: string }>(null);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  const initiateOrderCreation = async () => {
    if (!selectedPlan) { showError('Select a plan first'); return; }
    if (!isConnected || !address) { showError('Connect wallet first'); return; }
    // prepare request and open confirm modal
    const req = { packageType: getPackageTypeForAPI(selectedPlan), paymentMethod: 'USDT' as const, walletAddress: address };
    setPendingOrderRequest(req);
    setShowConfirm(true);
  };

  const handleConfirmCancel = async () => {
    // If order already created (user cancelled after creation), call cancel endpoint
    try {
      if (createdOrderId) {
        await cancelOrder(createdOrderId);
        showSuccess('Order cancelled successfully');
      }
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to cancel order');
    } finally {
      // reset states
      setShowConfirm(false);
      setPendingOrderRequest(null);
      setCreatedOrderId(null);
      setIsProcessing(false);
    }
  };

  const handleConfirmProceed = async () => {
    if (!pendingOrderRequest) return;
    setIsProcessing(true);
    try {
      await updateWalletAddress(pendingOrderRequest.walletAddress);
      const created = await createOrder(pendingOrderRequest);
      setCreatedOrderId(created.orderId);
      setCreatedOrder(created);
      showSuccess('Order created. Proceed to approve.');
      setShowConfirm(false);
      setShowApprovalModal(true); // now show approval modal
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to create order');
      setShowConfirm(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApprovalCancel = async () => {
    if (!createdOrderId) { setShowApprovalModal(false); return; }
    try {
      setIsProcessing(true);
      await cancelOrder(createdOrderId);
      showSuccess('Order cancelled successfully');
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Failed to cancel order');
    } finally {
      setIsProcessing(false);
      setShowApprovalModal(false);
      setPendingOrderRequest(null);
      setCreatedOrderId(null);
      setCreatedOrder(null);
    }
  };

  const handleApprovalProceed = async () => {
    if (!createdOrder) return;
    setShowApprovalModal(false);
    setIsProcessing(true);
    await blockchainFollowUp(createdOrder);
  };

  const blockchainFollowUp = async (_created: any) => {
    if (!selectedPlan || !walletClient || !address) { setIsProcessing(false); return; }
    try {
      const packageType = getPackageType(selectedPlan);
      showSuccess('Approving USDT...');
      const approveTx = await approveUSDTForPackage(packageType, walletClient);
      await approveTx.wait();
      showSuccess('USDT approved successfully!');
      showSuccess('Processing purchase...');
      const uniqueId = `user_${address.slice(0,8)}_${Date.now()}`;
      const purchaseTx = await purchasePackage(uniqueId, packageType, walletClient);
      await purchaseTx.wait();
      showSuccess('Subscription purchased successfully!');
      setCurrentStep(2);
    } catch (error: any) {
      showError(error?.message || 'Transaction failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStep1 = () => (
    <div className={`p-6 transition-all duration-300 ${isAnimating ? 'opacity-0 transform translate-x-full' : 'opacity-100 transform translate-x-0'}`}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#315591]">Subscription Plan</h2>
        <button onClick={handleClose} className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
      
      <p className="text-[#6FA8C4] mb-6">
        The Nexon Subscription Is Your Gateway To Limitless Possibilities! You can purchase multiple subscription packages to extend your access time and maximize your earning potential.
      </p>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#315591] mb-4">Add SUBSCRIPTION:</h3>
        {subscriptionPlans.map((plan, index) => (
          <div 
            key={index} 
            className={`flex items-center justify-between p-4 border rounded-lg mb-3 cursor-pointer transition-all duration-200 hover:shadow-md ${
              selectedPlan?.duration === plan.duration 
                ? 'border-[#315591] bg-blue-50' 
                : 'border-gray-200 hover:border-[#315591]'
            }`}
            onClick={() => handlePlanSelection(plan)}
          >
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                selectedPlan?.duration === plan.duration 
                  ? 'border-[#315591] bg-[#315591]' 
                  : 'border-gray-300'
              }`}>
                {selectedPlan?.duration === plan.duration && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <span className={`font-semibold transition-colors ${
                selectedPlan?.duration === plan.duration ? 'text-[#315591]' : 'text-gray-700'
              }`}>
                {plan.duration}
              </span>
            </div>
            <div className="text-right">
              <div className={`font-semibold transition-colors ${
                selectedPlan?.duration === plan.duration ? 'text-[#315591]' : 'text-gray-700'
              }`}>
                {plan.price}
              </div>
              {plan.savings && (
                <div className="text-sm text-[#6FA8C4]">{plan.savings}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="text-sm text-[#6FA8C4] mb-6">
        You can purchase multiple subscription packages to extend your access time. Each purchase will add to your total subscription duration, ensuring uninterrupted access to all benefits.
      </p>

      <button
        onClick={handleContinue}
        disabled={!selectedPlan}
        className={`w-full py-2 px-6 rounded-full font-semibold text-lg transition-all duration-200 ${
          selectedPlan 
            ? 'bg-[#315591] text-white hover:bg-[#2a4a7a] transform hover:scale-105' 
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        Continue With Selection
      </button>
    </div>
  );

  const renderStep2 = () => (
    <div className={`p-6 transition-all duration-300 ${isAnimating ? 'opacity-0 transform translate-x-full' : 'opacity-100 transform translate-x-0'}`}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#315591]">Subscription Plan</h2>
        <button onClick={handleClose} className="text-gray-500 hover:text-gray-700 transition-colors">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#315591] mb-4">SELECTED SUBSCRIPTION:</h3>
        <div className="bg-white p-4 rounded-lg border-2 border-[#315591] shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-[#315591] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-xl font-bold text-[#315591]">{selectedPlan?.duration}</span>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-[#315591]">{selectedPlan?.price}</div>
              {selectedPlan?.savings && (
                <div className="text-sm text-[#6FA8C4]">{selectedPlan.savings}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#315591] mb-4">Selected Blockchain</h3>
        <div className="bg-[#315591] text-white p-4 py-2 rounded-full shadow-lg text-center">
          <span className="font-semibold">Pay With {selectedBlockchain}</span>
        </div>
        {!isConnected && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="text-yellow-700 text-sm mb-2">
              Please connect your wallet to proceed with the purchase.
            </div>
            <button
              onClick={() => {
                // This will trigger the wallet connection modal
                if (typeof window !== 'undefined') {
                  // Try to trigger wallet connection
                  const event = new CustomEvent('connect-wallet');
                  window.dispatchEvent(event);
                }
              }}
              className="bg-[#315591] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#2a4a7a] transition-colors"
            >
              Connect Wallet
            </button>
          </div>
        )}

      </div>

      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="text-red-600 font-semibold mb-2">Important:</div>
        <div className="text-red-600 text-sm">
          You Are Sending BSC Mainnet Token! If The Payment Will Be Made To The Wrong Destination Address Or By Using The Wrong Network It Cannot Be Refunded! Double-Check The Payment Details Before Confirming The Transaction!
        </div>
      </div>

      <div className="mb-6">
        <label className="flex items-center gap-3 cursor-pointer">
          <div 
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${
              understandChecked 
                ? 'border-[#315591] bg-[#315591]' 
                : 'border-gray-300 hover:border-[#315591]'
            }`}
            onClick={() => setUnderstandChecked(!understandChecked)}
          >
            {understandChecked && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <span className="text-gray-700">I understand and I want to see the wallet address.</span>
        </label>
      </div>

      <div className="flex gap-3">
        <button onClick={handleBack} className="flex-1 bg-gray-300 text-gray-700 py-3 px-6 rounded-full font-semibold hover:bg-gray-400 transition-colors">Back</button>
        <button onClick={initiateOrderCreation} disabled={!understandChecked || isProcessing || !isConnected || walletCheckLoading || orderCreateLoading} className="flex-1 bg-[#315591] text-white py-2 px-6 rounded-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#2a4a7a] transition-colors flex items-center justify-center gap-2">
          {isProcessing ? 'Processing...' : 'Purchase'}
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className={`p-6 transition-all duration-300 ${isAnimating ? 'opacity-0 transform translate-x-full' : 'opacity-100 transform translate-x-0'}`}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#315591]">Transaction Status</h2>
        <button onClick={handleClose} className="text-gray-500 hover:text-gray-700 transition-colors">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17L4 12" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h3 className="text-xl font-bold text-[#315591] mb-2">Purchase Successful!</h3>
        
        {/* Order Details */}
        {successfulOrder && (
          <div className="bg-white/30 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl p-4 mb-6">
            <h4 className="text-lg font-semibold text-[#315591] mb-3">Order Details</h4>
            <div className="text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Order ID:</span>
                <span className="font-semibold text-[#315591]">{successfulOrder.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Package:</span>
                <span className="font-semibold text-[#315591]">{successfulOrder.packageName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold text-[#315591]">{successfulOrder.amount} {successfulOrder.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-semibold text-green-600">{successfulOrder.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-semibold text-[#315591]">
                  {new Date(successfulOrder.orderDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        )}
        
        <p className="text-gray-600 mb-6">
          Your subscription has been activated successfully. You can now access all the features.
        </p>
        
        <button
          onClick={handleClose}
          className="w-full bg-[#315591] text-white py-3 px-6 rounded-full font-semibold hover:bg-[#2a4a7a] transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );

  const renderLoader = () => (
    <div className="flex items-center justify-center h-full">
      <div className="w-12 h-12 border-4 border-gray-200 border-t-[#315591] rounded-full animate-spin"></div>
    </div>
  );

  const renderModal = () => {
    if (isAnimating) {
      return renderLoader();
    }
    
    switch (currentStep) {
      case 0:
        return renderStep1();
      case 1:
        return renderStep2();
      case 2:
        return renderStep3();
      default:
        return renderStep1();
    }
  };

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="container mx-auto">
        {/* Header Section */}
        <div className="mb-12">
          <h1 className="text-2xl md:text-3xl font-bold text-[#315591] mb-4">
            Subscription
          </h1>
          <p className="text-lg md:text-md text-white max-w-4xl leading-relaxed">
            The Nexon Subscription Gives You Access To Exclusive Opportunities To Earn, Connect, And Grow Within A Community Of Business-Minded Individuals.
          </p>
        </div>

        {/* Current Subscription Status */}
        <div className="py-8 mb-12 text-center">
          {subscriptionLoading ? (
            <div className="flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-[#315591] border-t-transparent rounded-full animate-spin"></div>
              <span className="ml-3 text-[#6FA8C4]">Loading subscription status...</span>
            </div>
          ) : subscriptionError ? (
            <div className="text-red-600">
              Error loading subscription status: {subscriptionError}
            </div>
          ) : subscriptionStatus ? (
            <>
              <h2 className="text-2xl md:text-3xl font-semibold text-[#315591] mb-4">
                Your Current Subscription Status
              </h2>
              
              {/* Subscription Status Display */}
              <div className="p-6 mb-6">
                <div className={`text-3xl md:text-4xl font-bold mb-2 ${
                  (subscriptionStatus.hasActiveSubscription || isTrialActive) ? 'text-green-600' : 'text-red-600'
                }`}>
                  {(subscriptionStatus.hasActiveSubscription || isTrialActive) ? 'Active' : 'Inactive'}
                </div>
                
                {subscriptionStatus.hasActiveSubscription && subscriptionStatus.currentSubscription && (
                  <>
                    <div className="text-lg md:text-xl font-bold text-[#315591] mb-2 pb-2">
                      Total Subscription Days: {subscriptionStatus.totalSubscriptionDays} Days
                    </div>
                    <div className="text-lg md:text-xl font-bold text-[#315591] mb-2 pb-2">
                      Valid Until: {formatDate(subscriptionStatus.subscriptionExpiration)}
                    </div>
                    <div className="text-lg md:text-xl font-bold text-[#315591] mb-2 pb-2">
                      ({subscriptionStatus.currentSubscription.totalDaysRemaining} Days Left)
                    </div>
                    <div className="text-lg md:text-xl font-bold text-[#315591] mb-4 pb-2">
                      Total Purchases: {subscriptionStatus.currentSubscription.totalPurchases}
                    </div>
                  </>
                )}
                
                <div className="text-lg md:text-xl text-[#315591] mb-4 flex items-center justify-center gap-2">
                  <span>Wallet Address: {trimWalletAddress(subscriptionStatus.walletAddress)}</span>
                  <button
                    onClick={() => copyWalletAddress(subscriptionStatus.walletAddress)}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                    title="Copy wallet address"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8 4V16C8 17.1046 8.89543 18 10 18H18C19.1046 18 20 17.1046 20 16V7.24264C20 6.97742 19.8946 6.7228 19.7071 6.53553L16.4645 3.29289C16.2772 3.10536 16.0226 3 15.7574 3H10C8.89543 3 8 3.89543 8 5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M16 18V20C16 21.1046 15.1046 22 14 22H6C4.89543 22 4 21.1046 4 20V8C4 6.89543 4.89543 6 6 6H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                <div className="text-lg md:text-xl text-[#315591] mb-4">
                  User ID: {subscriptionStatus.uniqueUserId}
                </div>
                {/* 7-Day Trial Countdown (only show if no active paid subscription but trial still active) */}
                {!subscriptionStatus.hasActiveSubscription && isTrialActive && <TrialCountdown />}
              </div>

              {/* Subscription History */}
              {subscriptionStatus.subscriptionHistory && subscriptionStatus.subscriptionHistory.length > 0 && (
                <div className="mt-6 p-6 bg-white/20 backdrop-blur-md rounded-2xl border border-white/20">
                  <h4 className="text-lg font-semibold text-[#315591] mb-4">Subscription History</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {subscriptionStatus.subscriptionHistory.map((subscription, index) => (
                      <div key={index} className="bg-white/30 rounded-lg p-3 text-sm">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold text-[#315591]">
                              {subscription.packageType.replace('_', ' ')} Package
                            </div>
                            <div className="text-[#6FA8C4]">
                              {formatDate(subscription.startDate)} - {formatDate(subscription.endDate)}
                            </div>
                            <div className="text-[#6FA8C4] text-xs">
                              Transaction: {subscription.transactionHash.slice(0, 10)}...{subscription.transactionHash.slice(-6)}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              subscription.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {subscription.isActive ? 'Active' : 'Expired'}
                            </div>
                            <div className="text-[#315591] text-xs mt-1">
                              ${(parseFloat(subscription.amountPaid) / 1e18).toFixed(0)} USDT
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-left">
                <h3 className="text-xl md:text-2xl font-bold text-white mb-3">
                  {subscriptionStatus.hasActiveSubscription ? 'Extend Your Subscription' : 'Activate Your Subscription'}
                </h3>
                <p className="text-base md:text-lg text-white leading-relaxed">
                  {subscriptionStatus.hasActiveSubscription 
                    ? 'You can purchase additional subscription time to extend your benefits and continue earning bonuses. Multiple purchases will add to your total subscription duration.'
                    : isTrialActive
                      ? 'You are currently enjoying your 7-day trial. Activate a subscription any time to keep your benefits after the trial ends.'
                      : 'An Expired Subscription Means Your Business Volume Isn\'t Accumulating, And You\'re Not Earning Any Bonuses During The Inactive Period. Avoid This Risk By Purchasing Your Subscription Now.'
                  }
                </p>
              </div>
            </>
          ) : (
            <div className="text-[#6FA8C4]">
              No subscription data available
            </div>
          )}
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {subscriptionPlans.map((plan, index) => {
            // Check if this plan is in the subscription history as an active subscription
            const isCurrentPlan = subscriptionStatus?.hasActiveSubscription && 
              subscriptionStatus.subscriptionHistory?.some(sub => 
                sub.packageType === plan.packageType && sub.isActive
              );
            
            return (
              <div
                key={index}
                className={`relative bg-white/60 backdrop-blur-md p-6 flex flex-col justify-between rounded-2xl shadow-lg md:p-8 transition-all duration-300 hover:shadow-xl hover:scale-105 ${plan.isPopular ? '' : ''}`}
              >
                {/* Active Subscription Badge */}
                {isCurrentPlan && (
                  <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                    Active
                  </div>
                )}
                <div>
                  <div className='flex justify-between'>
                    <div className="text-center mb-6">
                      <h3 className="text-xl md:text-xl font-bold text-[#315591]">
                        {plan.duration}
                      </h3>
                    </div>

                    {plan.isPopular && (
                      <div className="">
                        <div className="text-[#6FA8C4] px-4 py-1 text-sm font-semibold">
                          MOST POPULAR
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Price */}
                  <div className="text-center mb-4">
                    <div className="text-3xl md:text-4xl font-bold text-[#315591]">
                      {plan.price}
                    </div>
                    {plan.savings && (
                      <div className="text-lg md:text-xl font-semibold text-[#6FA8C4] mt-2">
                        {plan.savings}
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  <div className="mb-8">
                    <ul className="space-y-4">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5">
                            <svg width="18" height="19" viewBox="0 0 18 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M9 17.2759C13.125 17.2759 16.5 13.9009 16.5 9.77588C16.5 5.65088 13.125 2.27588 9 2.27588C4.875 2.27588 1.5 5.65088 1.5 9.77588C1.5 13.9009 4.875 17.2759 9 17.2759Z" stroke="#6FA8C4" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5.8125 9.77582L7.935 11.8983L12.1875 7.65332" stroke="#6FA8C4" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                          <span className="text-base md:text-lg text-[#6FA8C4] leading-relaxed">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {/* Button */}
                <button 
                  onClick={() => handlePlanSelect(plan)}
                  className="w-full py-3 px-6 rounded-full font-semibold text-lg md:text-lg transition-colors bg-[#315591] text-white hover:bg-[#2a4a7a] cursor-pointer"
                >
                  {isCurrentPlan ? 'Extend Subscription' : plan.buttonText}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Drawer Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-white/40 bg-opacity-50 flex items-center justify-end z-50">
          <div 
            className={`bg-white/30 h-full w-full max-w-md shadow-2xl transition-all duration-300 ease-in-out ${
              showModal ? 'transform translate-x-0' : 'transform translate-x-full'
            }`}
            style={{
              backdropFilter: 'blur(22.799999237060547px)'
            }}
          >
            {renderModal()}
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-semibold text-[#315591] mb-4">Confirm Purchase</h3>
            <p className="text-sm text-gray-600 mb-4">This will create an order for the selected subscription. You can still cancel the order before approving the blockchain transaction. Continue?</p>
            <div className="flex gap-3 mt-4">
              <button onClick={handleConfirmCancel} disabled={isProcessing} className="flex-1 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium">Close</button>
              <button onClick={handleConfirmProceed} disabled={isProcessing} className="flex-1 py-2 rounded-full bg-[#315591] text-white font-semibold hover:bg-[#2a4a7a] disabled:opacity-50">{isProcessing ? 'Creating...' : 'Create Order'}</button>
            </div>
          </div>
        </div>
      )}

      {showApprovalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-semibold text-[#315591] mb-4">Approve & Complete</h3>
            <p className="text-sm text-gray-600 mb-4">Order ID: {createdOrderId}. Next step will approve USDT and execute the on-chain purchase. You may cancel the order now if you do not wish to continue.</p>
            <div className="flex gap-3 mt-4">
              <button onClick={handleApprovalCancel} disabled={isProcessing || orderCancelLoading} className="flex-1 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium disabled:opacity-50">{orderCancelLoading ? 'Cancelling...' : 'Cancel Order'}</button>
              <button onClick={handleApprovalProceed} disabled={isProcessing} className="flex-1 py-2 rounded-full bg-[#315591] text-white font-semibold hover:bg-[#2a4a7a] disabled:opacity-50">{isProcessing ? 'Processing...' : 'Approve & Pay'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Local component for 7-day trial countdown
const TrialCountdown = () => {
  const [remaining, setRemaining] = React.useState<string | null>(null);
  const compute = React.useCallback(() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      const createdAt = parsed?.createdAt || parsed?.user?.createdAt || localStorage.getItem('registrationCreatedAt'); // support both shapes & fallback
      if (!createdAt) return false;
      const start = new Date(createdAt).getTime();
      if (isNaN(start)) return false;
      const trialMs = 7 * 24 * 60 * 60 * 1000;
      const end = start + trialMs;
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) {
        setRemaining('Trial expired');
        return true;
      }
      const d = Math.floor(diff / (24 * 60 * 60 * 1000));
      const h = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
      const m = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
      const s = Math.floor((diff % (60 * 1000)) / 1000);
      setRemaining(`${d}d ${h}h ${m}m ${s}s`);
      return true;
    } catch (e) {
      console.error('TrialCountdown parse error', e);
      return false;
    }
  }, []);
  React.useEffect(() => {
    if (!compute()) return; // if compute failed (no data), don't start interval
    const id = setInterval(compute, 1000);
    const onVis = () => document.visibilityState === 'visible' && compute();
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [compute]);
  if (!remaining) return null;
  return (
    <div className="mt-4 p-4 bg-white/20 backdrop-blur-md rounded-xl inline-block border border-white/30">
      <div className="text-sm font-semibold text-[#315591]">7-Day Trial Remaining:</div>
      <div className="text-lg font-bold text-[#315591]">{remaining}</div>
    </div>
  );
};

export default Plan;
