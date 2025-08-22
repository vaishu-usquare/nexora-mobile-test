import React, { useState } from 'react';
import { useBinaryTree, PlacementPreference } from '@/hooks/useBinaryTree';

interface BinaryTreeSettingsProps {
  className?: string;
}

const BinaryTreeSettings: React.FC<BinaryTreeSettingsProps> = ({ className = '' }) => {
  const { placementPreference, updatePlacementPreference } = useBinaryTree();
  const [selectedPreference, setSelectedPreference] = useState<PlacementPreference>(placementPreference);
  // keep local selection in sync when server value loads/changes
  React.useEffect(() => {
    setSelectedPreference(placementPreference);
  }, [placementPreference]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPreference === placementPreference) return;
    setIsSubmitting(true);
    setMessage(null);
    try {
      const success = await updatePlacementPreference(selectedPreference);
      if (success) {
        setMessage({ text: 'Binary tree placement preference updated successfully!', type: 'success' });
      } else {
        setMessage({ text: 'Failed to update preference. Please try again.', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'An error occurred. Please try again later.', type: 'error' });
      console.error('Error updating placement preference:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const options: { value: PlacementPreference; label: string }[] = [
    { value: 'LEFT_BOTTOM', label: 'Left Bottom' },
    { value: 'RIGHT_BOTTOM', label: 'Right Bottom' },
    { value: 'WEAKER_TEAM', label: 'Weaker team' },
  ];

  return (
    <div className={`rounded-xl bg-white p-6 ${className}`}>
      <h3 className="text-lg font-semibold mb-5 text-[#22223B]">Default placement</h3>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-col gap-3">
          {options.map(opt => {
            const active = selectedPreference === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                disabled={isSubmitting}
                onClick={() => setSelectedPreference(opt.value)}
                className={`w-fit text-left rounded-xl px-4 py-3 font-medium transition-colors border focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4F46E5] ${
                  active
                    ? 'bg-[#315591] text-white border-[#315591] shadow'
                    : 'bg-gray-100 hover:bg-gray-200 text-[#22223B] border-transparent'
                } disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {message && (
          <div className={`p-3 rounded text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <button
          type="submit"
            disabled={isSubmitting || selectedPreference === placementPreference}
          className={`w-fit cursor-pointer rounded-xl px-6 py-4 text-center font-medium text-white transition-colors ${
            isSubmitting || selectedPreference === placementPreference
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-[#315591] hover:bg-[#315591]'
          }`}
        >
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </div>
  );
};

export default BinaryTreeSettings;
