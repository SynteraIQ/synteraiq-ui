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
	safelist: [
		// Dynamic Dashboard grid column spans - required for schema-driven layouts
		{
			pattern: /col-span-(1|2|3|4|5|6|7|8|9|10|11|12)/,
			variants: ['sm', 'md', 'lg', 'xl'],
		},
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
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					foreground: 'hsl(var(--info-foreground))'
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
			fontSize: {
				xs: ["var(--font-xs)", { lineHeight: "var(--leading-xs)" }],
				sm: ["var(--font-sm)", { lineHeight: "var(--leading-sm)" }],
				base: ["var(--font-base)", { lineHeight: "var(--leading-base)" }],
				lg: ["var(--font-lg)", { lineHeight: "var(--leading-lg)" }],
				xl: ["var(--font-xl)", { lineHeight: "var(--leading-xl)" }],
				"2xl": ["var(--font-2xl)", { lineHeight: "var(--leading-2xl)" }],
				"3xl": ["var(--font-3xl)", { lineHeight: "var(--leading-3xl)" }],
			},
			spacing: {
				px: "1px",
				0: "0",
				0.5: "calc(var(--space-scale, 1) * 0.125rem)",
				1: "calc(var(--space-scale, 1) * 0.25rem)",
				2: "calc(var(--space-scale, 1) * 0.5rem)",
				3: "calc(var(--space-scale, 1) * 0.75rem)",
				4: "calc(var(--space-scale, 1) * 1rem)",
				5: "calc(var(--space-scale, 1) * 1.25rem)",
				6: "calc(var(--space-scale, 1) * 1.5rem)",
				8: "calc(var(--space-scale, 1) * 2rem)",
				10: "calc(var(--space-scale, 1) * 2.5rem)",
				12: "calc(var(--space-scale, 1) * 3rem)",
				16: "calc(var(--space-scale, 1) * 4rem)",
				20: "calc(var(--space-scale, 1) * 5rem)",
				24: "calc(var(--space-scale, 1) * 6rem)",
				32: "calc(var(--space-scale, 1) * 8rem)",
				40: "calc(var(--space-scale, 1) * 10rem)",
				48: "calc(var(--space-scale, 1) * 12rem)",
				56: "calc(var(--space-scale, 1) * 14rem)",
				64: "calc(var(--space-scale, 1) * 16rem)",
			},
			borderRadius: {
				sm: "calc(var(--radius-scale, 1) * 0.125rem)",
				DEFAULT: "calc(var(--radius-scale, 1) * 0.25rem)",
				md: "calc(var(--radius-scale, 1) * 0.375rem)",
				lg: "calc(var(--radius-scale, 1) * 0.5rem)",
				xl: "calc(var(--radius-scale, 1) * 0.75rem)",
				"2xl": "calc(var(--radius-scale, 1) * 1rem)",
				"3xl": "calc(var(--radius-scale, 1) * 1.5rem)",
				full: "9999px",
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