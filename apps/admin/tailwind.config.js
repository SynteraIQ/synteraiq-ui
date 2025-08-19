/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ["class"],
	content: [
		'./shared/**/*.{ts,tsx}',
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
		'../../packages/ui-kit/**/*.{ts,tsx}',
		"!../../packages/ui-kit/node_modules",
		'../../packages/ui-components/**/*.{ts,tsx}',
		'../../packages/design-system/**/*.{ts,tsx}',
		'../../packages/utils/**/*.{ts,tsx}',
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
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
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				}
			},
			fontFamily: {
				sans: ['var(--font-sans)', 'sans-serif'],
				serif: ['var(--font-serif)', 'serif'],
				mono: ['var(--font-mono)', 'monospace']
			},
			boxShadow: {
				'2xs': 'var(--shadow-2xs)',
				'xs': 'var(--shadow-xs)',
				'sm': 'var(--shadow-sm)',
				'DEFAULT': 'var(--shadow)',
				'md': 'var(--shadow-md)',
				'lg': 'var(--shadow-lg)',
				'xl': 'var(--shadow-xl)',
				'2xl': 'var(--shadow-2xl)'
			},
			letterSpacing: {
				normal: 'var(--tracking-normal)'
			},
			spacing: {
				'1': 'calc(var(--spacing) * 1)',
				'2': 'calc(var(--spacing) * 2)',
				'3': 'calc(var(--spacing) * 3)',
				'4': 'calc(var(--spacing) * 4)',
				'5': 'calc(var(--spacing) * 5)',
				'6': 'calc(var(--spacing) * 6)',
				'7': 'calc(var(--spacing) * 7)',
				'8': 'calc(var(--spacing) * 8)',
				'9': 'calc(var(--spacing) * 9)',
				'10': 'calc(var(--spacing) * 10)',
				'11': 'calc(var(--spacing) * 11)',
				'12': 'calc(var(--spacing) * 12)',
				'14': 'calc(var(--spacing) * 14)',
				'16': 'calc(var(--spacing) * 16)',
				'20': 'calc(var(--spacing) * 20)',
				'24': 'calc(var(--spacing) * 24)',
				'28': 'calc(var(--spacing) * 28)',
				'32': 'calc(var(--spacing) * 32)',
				'36': 'calc(var(--spacing) * 36)',
				'40': 'calc(var(--spacing) * 40)',
				'44': 'calc(var(--spacing) * 44)',
				'48': 'calc(var(--spacing) * 48)',
				'52': 'calc(var(--spacing) * 52)',
				'56': 'calc(var(--spacing) * 56)',
				'60': 'calc(var(--spacing) * 60)',
				'64': 'calc(var(--spacing) * 64)',
				'72': 'calc(var(--spacing) * 72)',
				'80': 'calc(var(--spacing) * 80)',
				'96': 'calc(var(--spacing) * 96)'
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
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
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} 