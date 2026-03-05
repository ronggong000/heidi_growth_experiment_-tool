type StatusBannerProps = {
  tone: "neutral" | "error" | "success";
  title: string;
  message: string;
};

export function StatusBanner({ tone, title, message }: StatusBannerProps) {
  return (
    <div className={`statusBanner statusBanner--${tone}`}>
      <p className="statusBanner__title">{title}</p>
      <p className="statusBanner__message">{message}</p>
    </div>
  );
}
