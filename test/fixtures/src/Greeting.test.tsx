import React from 'react'
import { render, screen } from '@testing-library/react'
import { Greeting } from './Greeting'

it('shows the name', async () => {
  render(<Greeting name="Ann" onLoad={async () => {}} />)
  expect(await screen.findByText('Ann')).toBeInTheDocument()
})
