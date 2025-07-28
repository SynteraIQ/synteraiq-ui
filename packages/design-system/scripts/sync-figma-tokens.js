#!/usr/bin/env node

/**
 * Script to sync design tokens between code and Figma
 * Run with: node scripts/sync-figma-tokens.js
 */

const fs = require('fs');
const path = require('path');

// Import design tokens from our system
const { designTokens } = require('../tokens/index.ts');

/**
 * Convert our design tokens to Figma Tokens format
 */
function convertToFigmaTokens(tokens) {
  const figmaTokens = {
    global: {},
    components: {}
  };

  // Convert colors
  if (tokens.colors) {
    figmaTokens.global.colors = {};
    
    // Primary colors
    if (tokens.colors.primary) {
      figmaTokens.global.colors.primary = {};
      Object.entries(tokens.colors.primary).forEach(([key, value]) => {
        figmaTokens.global.colors.primary[key] = {
          value: value,
          type: "color"
        };
      });
    }

    // Semantic colors
    if (tokens.colors.semantic) {
      figmaTokens.global.colors.semantic = {};
      Object.entries(tokens.colors.semantic).forEach(([key, value]) => {
        figmaTokens.global.colors.semantic[key] = {
          value: value,
          type: "color"
        };
      });
    }
  }

  // Convert typography
  if (tokens.typography) {
    figmaTokens.global.typography = {};
    
    if (tokens.typography.fontFamily) {
      figmaTokens.global.typography['font-family'] = {};
      Object.entries(tokens.typography.fontFamily).forEach(([key, value]) => {
        figmaTokens.global.typography['font-family'][key] = {
          value: value[0], // Take first font in stack
          type: "fontFamilies"
        };
      });
    }

    if (tokens.typography.fontSize) {
      figmaTokens.global.typography['font-size'] = {};
      Object.entries(tokens.typography.fontSize).forEach(([key, value]) => {
        figmaTokens.global.typography['font-size'][key] = {
          value: value[0], // Take font size value
          type: "fontSizes"
        };
      });
    }

    if (tokens.typography.fontWeight) {
      figmaTokens.global.typography['font-weight'] = {};
      Object.entries(tokens.typography.fontWeight).forEach(([key, value]) => {
        figmaTokens.global.typography['font-weight'][key] = {
          value: value,
          type: "fontWeights"
        };
      });
    }
  }

  // Convert spacing
  if (tokens.spacing) {
    figmaTokens.global.spacing = {};
    Object.entries(tokens.spacing).forEach(([key, value]) => {
      figmaTokens.global.spacing[key] = {
        value: value,
        type: "spacing"
      };
    });
  }

  // Convert border radius
  if (tokens.borderRadius) {
    figmaTokens.global['border-radius'] = {};
    Object.entries(tokens.borderRadius).forEach(([key, value]) => {
      figmaTokens.global['border-radius'][key] = {
        value: value,
        type: "borderRadius"
      };
    });
  }

  // Convert shadows
  if (tokens.shadows) {
    figmaTokens.global.shadows = {};
    Object.entries(tokens.shadows).forEach(([key, value]) => {
      figmaTokens.global.shadows[key] = {
        value: value,
        type: "boxShadow"
      };
    });
  }

  // Convert component tokens
  if (tokens.components) {
    Object.entries(tokens.components).forEach(([componentName, componentTokens]) => {
      figmaTokens.components[componentName] = {};
      
      Object.entries(componentTokens).forEach(([property, values]) => {
        figmaTokens.components[componentName][property] = {};
        
        if (typeof values === 'object') {
          Object.entries(values).forEach(([key, value]) => {
            figmaTokens.components[componentName][property][key] = {
              value: value,
              type: property.includes('height') ? "sizing" : "spacing"
            };
          });
        } else {
          figmaTokens.components[componentName][property] = {
            value: values,
            type: property.includes('radius') ? "borderRadius" : "spacing"
          };
        }
      });
    });
  }

  return figmaTokens;
}

/**
 * Generate Figma component specifications
 */
function generateComponentSpecs() {
  return {
    button: {
      name: "Button",
      description: "Primary interactive element",
      variants: {
        variant: ["default", "destructive", "outline", "secondary", "ghost", "link"],
        size: ["sm", "default", "lg"],
        state: ["default", "hover", "focus", "disabled", "loading"]
      },
      properties: {
        borderRadius: "6px",
        fontFamily: "Inter",
        fontWeight: "500",
        shadow: "0 1px 3px rgba(0,0,0,0.05)"
      }
    },
    input: {
      name: "Input",
      description: "Form input element",
      variants: {
        size: ["sm", "default", "lg"],
        variant: ["default", "filled", "ghost"],
        state: ["default", "focus", "error", "disabled"]
      },
      properties: {
        borderRadius: "6px",
        border: "1px solid",
        fontFamily: "Inter",
        fontWeight: "400"
      }
    },
    card: {
      name: "Card",
      description: "Content container",
      variants: {
        variant: ["default", "outlined", "elevated", "interactive"],
        padding: ["none", "sm", "default", "lg"]
      },
      properties: {
        borderRadius: "12px",
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        shadow: "0 1px 3px rgba(0,0,0,0.05)"
      }
    },
    stepCard: {
      name: "Step Card",
      description: "Workflow step component",
      variants: {
        status: ["active", "pending", "completed", "error"]
      },
      properties: {
        borderRadius: "12px",
        border: "2px solid",
        gradientBackground: "status-based",
        iconContainer: "16x16px with 2px padding",
        stepNumber: "24x24px circle"
      }
    },
    activityItem: {
      name: "Activity Item",
      description: "Activity feed item",
      variants: {
        status: ["success", "warning", "error", "info", "neutral"]
      },
      properties: {
        borderRadius: "8px",
        statusDot: "12px circle",
        padding: "12px",
        background: "status-tinted"
      }
    }
  };
}

/**
 * Main sync function
 */
function syncToFigma() {
  console.log('🎨 Syncing design tokens to Figma format...');

  try {
    // Convert tokens
    const figmaTokens = convertToFigmaTokens(designTokens);
    
    // Write tokens file
    const tokensPath = path.join(__dirname, '../figma/tokens.json');
    fs.writeFileSync(tokensPath, JSON.stringify(figmaTokens, null, 2));
    
    // Generate component specs
    const componentSpecs = generateComponentSpecs();
    const specsPath = path.join(__dirname, '../figma/component-specs.json');
    fs.writeFileSync(specsPath, JSON.stringify(componentSpecs, null, 2));
    
    console.log('✅ Successfully synced design tokens!');
    console.log(`📁 Figma tokens: ${tokensPath}`);
    console.log(`📋 Component specs: ${specsPath}`);
    console.log('');
    console.log('📖 Next steps:');
    console.log('1. Open Figma and install the "Figma Tokens" plugin');
    console.log('2. Import the tokens.json file');
    console.log('3. Use component-specs.json to create matching components');
    console.log('4. Set up your design system library');
    
  } catch (error) {
    console.error('❌ Error syncing tokens:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  syncToFigma();
}

module.exports = { syncToFigma, convertToFigmaTokens, generateComponentSpecs };