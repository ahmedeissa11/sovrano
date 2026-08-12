interface QuantityStepperProps {
  value: number
  onDecrement: () => void
  onIncrement: () => void
  min?: number
  max?: number
  label?: string
}

export default function QuantityStepper({
  value,
  onDecrement,
  onIncrement,
  min = 1,
  max,
  label = 'Quantity',
}: QuantityStepperProps) {
  const atMin = value <= min
  const atMax = typeof max === 'number' && value >= max

  return (
    <div className="qty" role="group" aria-label={label}>
      <button
        type="button"
        className="qty__btn"
        onClick={onDecrement}
        disabled={atMin}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="qty__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="qty__btn"
        onClick={onIncrement}
        disabled={atMax}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}
