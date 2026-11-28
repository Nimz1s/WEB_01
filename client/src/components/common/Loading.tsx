interface LoadingProps {
  text?: string;
  fullScreen?: boolean;
}

const Loading = ({ text = 'Завантаження...', fullScreen = false }: LoadingProps) => {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${
        fullScreen ? 'min-h-screen' : 'py-8'
      }`}
    >
      <div className="h-6 w-6 animate-spin rounded-full border-4 border-gray-200 border-t-primary-600" />

      <span className="text-sm text-gray-600 dark:text-gray-300">{text}</span>
    </div>
  );
};

export default Loading;