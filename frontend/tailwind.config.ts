import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	container: {
  		center: true,
  		padding: '1.25rem',
  		screens: {
  			'2xl': '72rem'
  		}
  	},
  	extend: {
  		colors: {
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			void: 'var(--void)',
  			slate: {
  				DEFAULT: 'var(--slate)'
  			},
  			stone: {
  				DEFAULT: 'var(--stone)'
  			},
  			mist: 'var(--mist)',
  			ink: 'var(--ink)',
  			fog: 'var(--fog)',
  			copper: {
  				DEFAULT: 'var(--copper)',
  				bright: 'var(--copper-bright)'
  			},
  			line: 'var(--line)'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		fontFamily: {
  			display: [
  				'var(--font-display)',
  				'Georgia',
  				'serif'
  			],
  			sans: [
  				'var(--font-sans)',
  				'system-ui',
  				'sans-serif'
  			]
  		},
  		maxWidth: {
  			content: '72rem'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			marquee: {
  				from: {
  					transform: 'translateX(0)'
  				},
  				to: {
  					transform: 'translateX(-100%)'
  				}
  			},
  			shimmer: {
  				from: {
  					backgroundPosition: '200% 0'
  				},
  				to: {
  					backgroundPosition: '-200% 0'
  				}
  			},
  			'border-spin': {
  				to: {
  					'--border-angle': '360deg'
  				}
  			},
  			aurora: {
  				'0%': { transform: 'rotate(0deg) scale(1)' },
  				'50%': { transform: 'rotate(180deg) scale(1.08)' },
  				'100%': { transform: 'rotate(360deg) scale(1)' },
  			},
  			'pulse-soft': {
  				'0%, 100%': { opacity: '0.28' },
  				'50%': { opacity: '0.48' },
  			},
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			marquee: 'marquee 40s linear infinite',
  			shimmer: 'shimmer 3s linear infinite',
  			'border-spin': 'border-spin 6s linear infinite',
  			aurora: 'aurora 36s linear infinite',
  			'pulse-soft': 'pulse-soft 7s ease-in-out infinite',
  		}
  	}
  },
  plugins: [animate],
} satisfies Config;
