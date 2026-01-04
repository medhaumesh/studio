import Logo from './logo';

const Header = () => {
  return (
    <header className="flex flex-col items-center text-center">
      <div className="flex items-center gap-3">
        <Logo className="w-12 h-12 text-primary" />
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
          ClariFire
        </h1>
      </div>
      <div className="mt-6 max-w-2xl p-6 rounded-lg shadow-md bg-gradient-to-br from-yellow-100 to-orange-200 dark:from-yellow-900/50 dark:to-orange-800/50">
        <p className="text-lg font-medium text-yellow-900 dark:text-yellow-100">
          Stuck on a concept? Let our AI create a personalized explanation that bridges your learning gaps.
        </p>
      </div>
    </header>
  );
};

export default Header;
