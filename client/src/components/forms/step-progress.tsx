interface StepProgressProps {
  currentStep: number;
  totalSteps: number;
}

export default function StepProgress({ currentStep, totalSteps }: StepProgressProps) {
  const steps = Array.from({ length: Math.min(4, totalSteps) }, (_, i) => i + 1);
  
  return (
    <div className="flex items-center space-x-8">
      {steps.map((step) => (
        <div key={step} className={`step-indicator ${step <= currentStep ? 'active' : ''} flex items-center space-x-2`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
            step <= currentStep 
              ? 'bg-primary text-primary-foreground' 
              : 'bg-muted text-muted-foreground'
          }`}>
            {step}
          </div>
          <span className={`text-sm ${step <= currentStep ? 'font-medium' : 'text-muted-foreground'}`}>
            {step === 1 && 'Thời lượng'}
            {step === 2 && 'Học sinh'}
            {step === 3 && 'Giáo viên'}
            {step === 4 && 'Chủ đề'}
          </span>
        </div>
      ))}
      
      {totalSteps > 4 && (
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">...{totalSteps - 4} bước tiếp theo</span>
        </div>
      )}
    </div>
  );
}
