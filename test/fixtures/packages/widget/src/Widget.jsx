import React from 'react'
import { render } from '@testing-library/react'

export default function Widget() {
  render(<div />)
  return <p>widget</p>
}
