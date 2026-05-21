import type { SymbolEntry, SymbolCategory } from "./types";

export const SYMBOLS: SymbolEntry[] = [
  // Greek lowercase
  { symbol: "α", name: "alpha", latex: "\\alpha", category: "greek" },
  { symbol: "β", name: "beta", latex: "\\beta", category: "greek" },
  { symbol: "γ", name: "gamma", latex: "\\gamma", category: "greek" },
  { symbol: "δ", name: "delta", latex: "\\delta", category: "greek" },
  { symbol: "ε", name: "epsilon", latex: "\\epsilon", category: "greek" },
  { symbol: "ζ", name: "zeta", latex: "\\zeta", category: "greek" },
  { symbol: "η", name: "eta", latex: "\\eta", category: "greek" },
  { symbol: "θ", name: "theta", latex: "\\theta", category: "greek" },
  { symbol: "ι", name: "iota", latex: "\\iota", category: "greek" },
  { symbol: "κ", name: "kappa", latex: "\\kappa", category: "greek" },
  { symbol: "λ", name: "lambda", latex: "\\lambda", category: "greek" },
  { symbol: "μ", name: "mu", latex: "\\mu", category: "greek" },
  { symbol: "ν", name: "nu", latex: "\\nu", category: "greek" },
  { symbol: "ξ", name: "xi", latex: "\\xi", category: "greek" },
  { symbol: "π", name: "pi", latex: "\\pi", category: "greek" },
  { symbol: "ρ", name: "rho", latex: "\\rho", category: "greek" },
  { symbol: "σ", name: "sigma", latex: "\\sigma", category: "greek" },
  { symbol: "τ", name: "tau", latex: "\\tau", category: "greek" },
  { symbol: "υ", name: "upsilon", latex: "\\upsilon", category: "greek" },
  { symbol: "φ", name: "phi", latex: "\\phi", category: "greek" },
  { symbol: "χ", name: "chi", latex: "\\chi", category: "greek" },
  { symbol: "ψ", name: "psi", latex: "\\psi", category: "greek" },
  { symbol: "ω", name: "omega", latex: "\\omega", category: "greek" },
  // Greek uppercase
  { symbol: "Γ", name: "Gamma", latex: "\\Gamma", category: "greek" },
  { symbol: "Δ", name: "Delta", latex: "\\Delta", category: "greek" },
  { symbol: "Θ", name: "Theta", latex: "\\Theta", category: "greek" },
  { symbol: "Λ", name: "Lambda", latex: "\\Lambda", category: "greek" },
  { symbol: "Ξ", name: "Xi", latex: "\\Xi", category: "greek" },
  { symbol: "Π", name: "Pi", latex: "\\Pi", category: "greek" },
  { symbol: "Σ", name: "Sigma", latex: "\\Sigma", category: "greek" },
  { symbol: "Υ", name: "Upsilon", latex: "\\Upsilon", category: "greek" },
  { symbol: "Φ", name: "Phi", latex: "\\Phi", category: "greek" },
  { symbol: "Ψ", name: "Psi", latex: "\\Psi", category: "greek" },
  { symbol: "Ω", name: "Omega", latex: "\\Omega", category: "greek" },

  // Math operators
  { symbol: "∑", name: "sum", latex: "\\sum", category: "math" },
  { symbol: "∏", name: "product", latex: "\\prod", category: "math" },
  { symbol: "∫", name: "integral", latex: "\\int", category: "math" },
  { symbol: "∬", name: "double integral", latex: "\\iint", category: "math" },
  { symbol: "∮", name: "contour integral", latex: "\\oint", category: "math" },
  { symbol: "∂", name: "partial", latex: "\\partial", category: "math" },
  { symbol: "∇", name: "nabla del gradient", latex: "\\nabla", category: "math" },
  { symbol: "≈", name: "approximately equal", latex: "\\approx", category: "math" },
  { symbol: "≠", name: "not equal", latex: "\\neq", category: "math" },
  { symbol: "≤", name: "less than or equal", latex: "\\leq", category: "math" },
  { symbol: "≥", name: "greater than or equal", latex: "\\geq", category: "math" },
  { symbol: "±", name: "plus minus", latex: "\\pm", category: "math" },
  { symbol: "∞", name: "infinity", latex: "\\infty", category: "math" },
  { symbol: "√", name: "square root", latex: "\\sqrt{}", category: "math" },
  { symbol: "∝", name: "proportional to", latex: "\\propto", category: "math" },
  { symbol: "×", name: "times cross product", latex: "\\times", category: "math" },
  { symbol: "·", name: "dot product", latex: "\\cdot", category: "math" },
  { symbol: "÷", name: "division", latex: "\\div", category: "math" },
  { symbol: "≡", name: "equivalent identical", latex: "\\equiv", category: "math" },
  { symbol: "≪", name: "much less than", latex: "\\ll", category: "math" },
  { symbol: "≫", name: "much greater than", latex: "\\gg", category: "math" },

  // Logic
  { symbol: "∀", name: "for all universal", latex: "\\forall", category: "logic" },
  { symbol: "∃", name: "there exists", latex: "\\exists", category: "logic" },
  { symbol: "¬", name: "not negation", latex: "\\neg", category: "logic" },
  { symbol: "∧", name: "and conjunction", latex: "\\land", category: "logic" },
  { symbol: "∨", name: "or disjunction", latex: "\\lor", category: "logic" },
  { symbol: "⇒", name: "implies", latex: "\\Rightarrow", category: "logic" },
  { symbol: "⇔", name: "iff biconditional", latex: "\\Leftrightarrow", category: "logic" },
  { symbol: "⊢", name: "proves turnstile", latex: "\\vdash", category: "logic" },
  { symbol: "⊨", name: "models entails", latex: "\\models", category: "logic" },

  // Arrows
  { symbol: "→", name: "right arrow", latex: "\\to", category: "arrows" },
  { symbol: "←", name: "left arrow", latex: "\\leftarrow", category: "arrows" },
  { symbol: "↔", name: "left right arrow", latex: "\\leftrightarrow", category: "arrows" },
  { symbol: "⇒", name: "double right arrow", latex: "\\Rightarrow", category: "arrows" },
  { symbol: "⇐", name: "double left arrow", latex: "\\Leftarrow", category: "arrows" },
  { symbol: "↑", name: "up arrow", latex: "\\uparrow", category: "arrows" },
  { symbol: "↓", name: "down arrow", latex: "\\downarrow", category: "arrows" },
  { symbol: "↦", name: "maps to", latex: "\\mapsto", category: "arrows" },
  { symbol: "⟹", name: "long implies", latex: "\\Longrightarrow", category: "arrows" },
  { symbol: "⟺", name: "long iff", latex: "\\Longleftrightarrow", category: "arrows" },

  // Sets
  { symbol: "ℝ", name: "real numbers", latex: "\\mathbb{R}", category: "sets" },
  { symbol: "ℂ", name: "complex numbers", latex: "\\mathbb{C}", category: "sets" },
  { symbol: "ℕ", name: "natural numbers", latex: "\\mathbb{N}", category: "sets" },
  { symbol: "ℤ", name: "integers", latex: "\\mathbb{Z}", category: "sets" },
  { symbol: "ℚ", name: "rational numbers", latex: "\\mathbb{Q}", category: "sets" },
  { symbol: "∅", name: "empty set", latex: "\\emptyset", category: "sets" },
  { symbol: "∈", name: "element of", latex: "\\in", category: "sets" },
  { symbol: "∉", name: "not element of", latex: "\\notin", category: "sets" },
  { symbol: "⊂", name: "subset", latex: "\\subset", category: "sets" },
  { symbol: "⊆", name: "subset or equal", latex: "\\subseteq", category: "sets" },
  { symbol: "⊃", name: "superset", latex: "\\supset", category: "sets" },
  { symbol: "∪", name: "union", latex: "\\cup", category: "sets" },
  { symbol: "∩", name: "intersection", latex: "\\cap", category: "sets" },
  { symbol: "∖", name: "set minus", latex: "\\setminus", category: "sets" },

  // Physics / Engineering
  { symbol: "ℏ", name: "hbar planck", latex: "\\hbar", category: "physics" },
  { symbol: "°", name: "degree", latex: "^\\circ", category: "physics" },
  { symbol: "Å", name: "angstrom", category: "physics" },
  { symbol: "μ", name: "micro mu", latex: "\\mu", category: "physics" },
  { symbol: "Ω", name: "ohm omega", latex: "\\Omega", category: "physics" },
  { symbol: "℃", name: "celsius", category: "physics" },

  // Superscripts
  { symbol: "⁰", name: "superscript 0", category: "superscript" },
  { symbol: "¹", name: "superscript 1", category: "superscript" },
  { symbol: "²", name: "superscript 2", category: "superscript" },
  { symbol: "³", name: "superscript 3", category: "superscript" },
  { symbol: "⁴", name: "superscript 4", category: "superscript" },
  { symbol: "⁵", name: "superscript 5", category: "superscript" },
  { symbol: "⁶", name: "superscript 6", category: "superscript" },
  { symbol: "⁷", name: "superscript 7", category: "superscript" },
  { symbol: "⁸", name: "superscript 8", category: "superscript" },
  { symbol: "⁹", name: "superscript 9", category: "superscript" },
  { symbol: "ⁿ", name: "superscript n", category: "superscript" },

  // Subscripts
  { symbol: "₀", name: "subscript 0", category: "subscript" },
  { symbol: "₁", name: "subscript 1", category: "subscript" },
  { symbol: "₂", name: "subscript 2", category: "subscript" },
  { symbol: "₃", name: "subscript 3", category: "subscript" },
  { symbol: "₄", name: "subscript 4", category: "subscript" },
  { symbol: "₅", name: "subscript 5", category: "subscript" },
  { symbol: "₆", name: "subscript 6", category: "subscript" },
  { symbol: "₇", name: "subscript 7", category: "subscript" },
  { symbol: "₈", name: "subscript 8", category: "subscript" },
  { symbol: "₉", name: "subscript 9", category: "subscript" },
  { symbol: "ₙ", name: "subscript n", category: "subscript" },

  // LaTeX snippets
  { symbol: "\\frac{}{}", name: "fraction", latex: "\\frac{}{}", category: "latex" },
  { symbol: "\\sqrt{}", name: "square root", latex: "\\sqrt{}", category: "latex" },
  { symbol: "\\int_{}^{}", name: "integral bounds", latex: "\\int_{}^{}", category: "latex" },
  { symbol: "\\sum_{}^{}", name: "sum bounds", latex: "\\sum_{}^{}", category: "latex" },
  { symbol: "\\prod_{}^{}", name: "product bounds", latex: "\\prod_{}^{}", category: "latex" },
  { symbol: "\\lim_{}", name: "limit", latex: "\\lim_{}", category: "latex" },
  { symbol: "\\vec{}", name: "vector", latex: "\\vec{}", category: "latex" },
  { symbol: "\\hat{}", name: "hat unit vector", latex: "\\hat{}", category: "latex" },
  { symbol: "\\dot{}", name: "dot time derivative", latex: "\\dot{}", category: "latex" },
  { symbol: "\\ddot{}", name: "double dot", latex: "\\ddot{}", category: "latex" },
  { symbol: "\\bar{}", name: "bar mean", latex: "\\bar{}", category: "latex" },
  { symbol: "\\tilde{}", name: "tilde", latex: "\\tilde{}", category: "latex" },
  {
    symbol: "\\begin{pmatrix}\\end{pmatrix}",
    name: "matrix parentheses",
    latex: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}",
    category: "latex",
  },
  {
    symbol: "\\begin{bmatrix}\\end{bmatrix}",
    name: "matrix brackets",
    latex: "\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}",
    category: "latex",
  },
  {
    symbol: "\\begin{cases}\\end{cases}",
    name: "cases piecewise",
    latex: "\\begin{cases} a & \\text{if } x > 0 \\\\ b & \\text{otherwise} \\end{cases}",
    category: "latex",
  },
  { symbol: "\\text{}", name: "text in math", latex: "\\text{}", category: "latex" },
  { symbol: "\\mathbf{}", name: "bold math", latex: "\\mathbf{}", category: "latex" },
  { symbol: "\\mathbb{}", name: "blackboard bold", latex: "\\mathbb{}", category: "latex" },
  { symbol: "\\left(\\right)", name: "auto-sized parens", latex: "\\left( \\right)", category: "latex" },
  { symbol: "\\left[\\right]", name: "auto-sized brackets", latex: "\\left[ \\right]", category: "latex" },
  { symbol: "\\left\\{\\right\\}", name: "auto-sized braces", latex: "\\left\\{ \\right\\}", category: "latex" },
];

export const CATEGORY_LABELS: Record<SymbolCategory, string> = {
  greek: "Greek",
  math: "Math",
  logic: "Logic",
  arrows: "Arrows",
  sets: "Sets",
  physics: "Physics",
  superscript: "Superscripts",
  subscript: "Subscripts",
  latex: "LaTeX",
};

export const CATEGORIES: SymbolCategory[] = [
  "greek",
  "math",
  "logic",
  "arrows",
  "sets",
  "physics",
  "superscript",
  "subscript",
  "latex",
];

export function searchSymbols(query: string): SymbolEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return SYMBOLS;
  return SYMBOLS.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.symbol.includes(q) ||
      (s.latex?.toLowerCase().includes(q) ?? false)
  );
}
