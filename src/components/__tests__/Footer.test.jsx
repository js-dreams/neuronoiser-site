import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Footer from '../Footer'

describe('Footer', () => {
  it('renders copyright text', () => {
    const { getByText } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    )
    expect(getByText(/2026 Danny Reiser/i)).toBeInTheDocument()
  })

  it('links to dannyreiser.com, where Danny can be contacted', () => {
    const { getByText } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    )
    const contactLink = getByText('dannyreiser.com')
    expect(contactLink).toBeInTheDocument()
    expect(contactLink.closest('a')).toHaveAttribute('href', 'https://dannyreiser.com')
  })

  it('matches snapshot', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    )
    expect(container).toMatchSnapshot()
  })
})
