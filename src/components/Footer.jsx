import { Link } from 'react-router-dom'

function Footer() {
    return (
        <footer className="text-center pt-8 border-t border-neon-cyan/20">
            <p className="text-gray-500 text-sm font-mono">
                &copy; 2026 Danny Reiser. All Rights Reserved.
            </p>
            <p className="text-gray-600 text-xs mt-2">
                <a href="https://dannyreiser.com" target="_blank" rel="noopener noreferrer" className="hover:text-neon-cyan transition duration-200">dannyreiser.com</a>
            </p>
        </footer>
    )
}

export default Footer
