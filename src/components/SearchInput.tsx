import { Input } from 'antd'
import { useState } from 'react'

interface SearchInputProps {
  /** Từ khóa đang áp dụng. Khi giá trị này đổi (ví dụ bấm Back), ô nhập đổi theo. */
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  className?: string
}

export default function SearchInput({ value, onSearch, placeholder, className }: SearchInputProps) {
  const [text, setText] = useState(value)
  const [syncedValue, setSyncedValue] = useState(value)
  if (syncedValue !== value) {
    setSyncedValue(value)
    setText(value)
  }

  return (
    <Input.Search
      className={className}
      placeholder={placeholder}
      allowClear
      value={text}
      onChange={(event) => setText(event.target.value)}
      onSearch={(next) => onSearch(next.trim())}
    />
  )
}
