import { Label } from "@/components/ui/label";
import React, { useState, useEffect, useRef } from "react";

export interface Option {
  id: string | number;
  label: string;
}

interface AutocompleteProps {
  options: Option[];
  label?: string;
  placeholder?: string;
  onSelect: (option: Option | null) => void;
  value?: Option | null;
  error: boolean;
}

const Autocomplete: React.FC<AutocompleteProps> = ({
  options,
  label,
  placeholder = "Buscar...",
  onSelect,
  value,
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<Option | null>(
    value || null
  );
  const [inputValue, setInputValue] = useState(value?.label || "");
  const [isUserTyping, setIsUserTyping] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedOption(value || null);
    setInputValue(value?.label || "");
  }, [value]);

  const filteredOptions = isUserTyping
    ? options.filter((option) =>
        option.label.toLowerCase().includes(inputValue.toLowerCase())
      )
    : options;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsUserTyping(false);
        setInputValue(selectedOption?.label || "");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedOption]);

  const handleSelect = (option: Option) => {
    setSelectedOption(option);
    setInputValue(option.label);
    setIsOpen(false);
    setIsUserTyping(false);
    onSelect(option);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setIsUserTyping(true);
    setIsOpen(true);

    if (!value.trim()) {
      setSelectedOption(null);
      onSelect(null);
    }
  };

  const handleInputClick = () => {
    setIsOpen(true);
    setIsUserTyping(false);
  };

  return (
    <div className="w-full " ref={wrapperRef}>
      {label && (
        <Label className={error ? "text-[#f35949]" : ""}>{label}</Label>
      )}

      <div className="relative border  rounded-lg ">
        <input
          type="text"
          className="w-full px-4 py-2 text-sm border-[1px] border-[##f0f1f0] rounded-lg focus:outline-none focus:ring-1 focus:ring-black focus:border-transparent"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          onClick={handleInputClick}
        />

        {isOpen && filteredOptions.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white rounded-lg shadow-lg max-h-60 overflow-auto">
            {filteredOptions.map((option) => (
              <div
                key={option.id}
                className={`px-4 py-2 cursor-pointer text-sm hover:bg-gray-100 ${
                  selectedOption?.id === option.id ? "bg-gray-50" : ""
                }`}
                onClick={() => handleSelect(option)}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Autocomplete;
