import React, { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export default function ThemedSelect({
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option...',
  disabled = false,
  invalid = false,
  ariaLabel,
  ariaDescribedBy,
  variant = 'default',
  wrapText = false,
}) {
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const rootRef = useRef(null)
  const listRef = useRef(null)
  const generatedId = useId()
  const triggerId = id || `themed-select-${generatedId}`
  const listboxId = `${triggerId}-listbox`

  const selectedIndex = options.findIndex((opt) => opt.value === value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
    }
  }, [open])

  useEffect(() => {
    if (open && listRef.current && highlightedIndex >= 0) {
      const optionEl = listRef.current.children[highlightedIndex]
      if (optionEl && typeof optionEl.scrollIntoView === 'function') {
        optionEl.scrollIntoView({ block: 'nearest' })
      }
    }
  }, [open, highlightedIndex])

  const openMenu = () => {
    if (disabled) return
    setOpen(true)
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0)
  }

  const closeMenu = () => {
    setOpen(false)
    setHighlightedIndex(-1)
  }

  const selectOption = (option) => {
    if (!option) return
    onChange({
      target: {
        name,
        value: option.value,
        type: 'select-one',
      },
    })
    closeMenu()
  }

  const handleKeyDown = (event) => {
    if (disabled) return

    if (!open) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault()
        openMenu()
      }
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu()
      return
    }

    if (event.key === 'Tab') {
      closeMenu()
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlightedIndex((prev) =>
        prev < options.length - 1 ? prev + 1 : 0
      )
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : options.length - 1
      )
      return
    }

    if (event.key === 'Home') {
      event.preventDefault()
      setHighlightedIndex(0)
      return
    }

    if (event.key === 'End') {
      event.preventDefault()
      setHighlightedIndex(Math.max(0, options.length - 1))
      return
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (highlightedIndex >= 0 && options[highlightedIndex]) {
        selectOption(options[highlightedIndex])
      }
    }
  }

  const SelectedIcon = selectedOption?.icon

  return (
    <div
      ref={rootRef}
      className={`themed-select ${open ? 'themed-select--open' : ''} ${
        invalid ? 'themed-select--invalid' : ''
      } ${variant === 'compact' ? 'themed-select--compact' : ''} ${
        wrapText ? 'themed-select--wrap' : ''
      }`}
    >
      <button
        id={triggerId}
        type="button"
        className="themed-select__trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-describedby={ariaDescribedBy}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span className="themed-select__value-wrap">
          {selectedOption?.badge && (
            <span className="themed-select__badge" aria-hidden="true">
              {selectedOption.badge}
            </span>
          )}
          {!selectedOption?.badge && SelectedIcon && (
            <span className="themed-select__icon" aria-hidden="true">
              <SelectedIcon size={16} />
            </span>
          )}
          <span
            className={`themed-select__value ${
              !selectedOption ? 'themed-select__placeholder' : ''
            }`}
            lang={selectedOption?.lang}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>

        <span className="themed-select__chevron" aria-hidden="true">
          <ChevronDown size={16} />
        </span>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="themed-select__menu"
          aria-labelledby={triggerId}
          tabIndex={-1}
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value
            const isHighlighted = idx === highlightedIndex
            const OptIcon = option.icon

            return (
              <li
                key={`${option.value}-${idx}`}
                role="option"
                aria-selected={isSelected}
                className={`themed-select__option ${
                  isSelected ? 'themed-select__option--selected' : ''
                } ${
                  isHighlighted ? 'themed-select__option--highlighted' : ''
                }`}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onMouseDown={(event) => {
                  event.preventDefault()
                  selectOption(option)
                }}
              >
                <span className="themed-select__option-main">
                  {option.badge && (
                    <span
                      className="themed-select__option-badge"
                      aria-hidden="true"
                    >
                      {option.badge}
                    </span>
                  )}
                  {!option.badge && OptIcon && (
                    <span
                      className="themed-select__option-icon"
                      aria-hidden="true"
                    >
                      <OptIcon size={16} />
                    </span>
                  )}
                  <span className="themed-select__option-copy">
                    <span
                      className="themed-select__option-label"
                      lang={option.lang}
                    >
                      {option.label}
                    </span>
                    {option.description && (
                      <span className="themed-select__option-desc">
                        {option.description}
                      </span>
                    )}
                  </span>
                </span>

                {isSelected && (
                  <Check
                    size={16}
                    className="themed-select__check"
                    aria-hidden="true"
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
