import PredictionControls, { type PredictionData } from "./PredictionControls";
import "./PredictionCard.css";

interface PredictionCardProps {
  isWalletConnected?: boolean;
  /** Viewing an address in watch-only mode (no signing capability). */
  isWatchOnly?: boolean;
  isRoundActive?: boolean;
  isConnecting?: boolean;
  isSubmittingPrediction?: boolean;
  onPrediction?: (prediction: PredictionData) => void;
  walletBalance?: string | null;
}

const PredictionCard = ({
  isWalletConnected = false,
  isWatchOnly = false,
  isRoundActive = true,
  isConnecting = false,
  isSubmittingPrediction = false,
  onPrediction,
  walletBalance,
}: PredictionCardProps) => {

  const isDisabled =
    !isWalletConnected || isWatchOnly || !isRoundActive || isConnecting || isSubmittingPrediction;

  return (
    <div
      className={`prediction-card ${isDisabled ? "prediction-card--disabled" : ""}`}
      data-testid="prediction-card"
    >
      <PredictionControls
        isWalletConnected={isWalletConnected}
        isWatchOnly={isWatchOnly}
        isRoundActive={isRoundActive}
        isConnecting={isConnecting}
        isSubmittingPrediction={isSubmittingPrediction}
        onPrediction={onPrediction}
        walletBalance={walletBalance}
      />

    </div>
  );
};

export default PredictionCard;
