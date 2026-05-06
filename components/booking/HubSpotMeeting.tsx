interface Props {
  url: string
  label?: string
}

export function HubSpotMeeting({ url, label }: Props) {
  return (
    <div>
      {label && (
        <p style={{
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--eq-blue)',
          opacity: 0.6,
          marginBottom: 12,
        }}>
          {label}
        </p>
      )}
      <iframe
        src={url}
        style={{
          width: '100%',
          minHeight: 750,
          border: 'none',
          display: 'block',
        }}
        title={label ?? 'book a meeting'}
      />
    </div>
  )
}
