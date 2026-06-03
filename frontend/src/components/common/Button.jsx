const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const base = "px-4 py-2 font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center";
  const variants = {
    primary: "bg-primary text-white hover:bg-blue-600 shadow-lg shadow-blue-500/20",
    secondary: "bg-gray-800 text-secondary hover:bg-gray-700 border border-gray-700 shadow-lg shadow-cyan-500/10",
    danger: "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20",
    ghost: "bg-transparent text-gray-300 hover:text-white hover:bg-white/5"
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export default Button;
