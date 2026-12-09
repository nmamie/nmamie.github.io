import {
  AnchorHTMLAttributes,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { flow } from '../../utils/reader';

/** Page section with a small-caps label, anchor id and a gentle fade-in on scroll. */
const Section = ({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      data-section
      className={`scroll-mt-24 py-10 sm:py-12 reveal ${
        visible ? 'is-visible' : ''
      }`}
    >
      {title && (
        <div
          {...flow('sec', id)}
          className="flex items-baseline justify-between gap-4 mb-8 border-t-2 border-base-content pt-2.5"
        >
          <h2 className="section-label">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
};

export default Section;

/** Small text button used for "show all" toggles. */
export const TextButton = ({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="meta hover:text-primary transition-colors"
  >
    {children}
  </button>
);

/** External link that opens in a new tab. */
export const ExtLink = ({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href' | 'target' | 'rel'
>) => (
  <a href={href} target="_blank" rel="noreferrer" {...rest}>
    {children}
  </a>
);
