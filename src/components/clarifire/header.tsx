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
      <h2 className="mt-4 text-xl font-bold tracking-tight text-foreground max-w-2xl">
        Igniting Deep Understanding, Not Just Answers.
      </h2>
      <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
        Stuck on a concept? Paste your notes or questions, and let our AI create a personalized explanation that bridges your learning gaps.
      </p>
    </header>
  );
};

export default Header;
