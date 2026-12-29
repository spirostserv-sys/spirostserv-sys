import { useTranslation } from '../i18n'

const REPOSITORY = 'https://github.com/spirostserv-sys/spirostserv-sys/tree/main/ai-act-checker'

export function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="mt-auto border-t border-line print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-5 text-sm leading-6 text-muted sm:px-6">
        <p>{t.footer.privacy}</p>
        <p className="mt-1">
          {t.footer.disclaimer}{' '}
          <a href={REPOSITORY} rel="noreferrer" className="underline underline-offset-4 hover:text-ink">
            {t.footer.source}
          </a>
        </p>
      </div>
    </footer>
  )
}
