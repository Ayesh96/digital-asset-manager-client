const commentMentionStyles = {
  mentions__mention: {
    zIndex: 1,
    position: 'relative',
    backgroundColor: 'var(--primary)',
    color: 'var(--primary-foreground)',
    padding: '0.2rem 0px',

  },
  control: {
    fontSize: 14,
    fontWeight: 'normal',
  },

  '&from-node': {
    maxHeight: 200,
    overflowY: 'auto',
    backgroundColor: 'var(--background)',
    borderRadius: 'var(--radius)',
    boxShadow: 'var(--shadow-md)', // Use a shadow for popover
  },

  highlighter: {
    padding: '1rem 0.75rem', // Match Textarea padding
    border: '1px solid transparent',
    fontFamily: 'var(--font-sans)',
  },

  input: {
    padding: '1rem 0.75rem', // Match Textarea padding
    border: '1px solid var(--border)',
    borderRadius: 'calc(var(--radius) - 2px)', // Slightly less than full radius for inner element
    fontFamily: 'var(--font-sans)',
    backgroundColor: 'var(--input)',
    color: 'var(--foreground)',
    outline: 'none',
    minHeight: '2.5rem',
    alignItems: 'center',
    '&:focus': {
      borderColor: 'var(--ring)',
      boxShadow: '0 0 0 2px var(--ring)',
    },
  },

  suggestions: {
    list: {
      backgroundColor: 'var(--popover)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      fontSize: 14,
      fontFamily: 'var(--font-sans)',
      color: 'var(--popover-foreground)',
    },

    item: {
      padding: '0.5rem 0.75rem',
      borderBottom: '1px solid var(--border)',
      '&focused': {
        backgroundColor: 'var(--accent)', // Use accent color for focused item
        color: 'var(--accent-foreground)',
      },
      '&:last-child': {
        borderBottom: 'none',
      },
    },
  },
};

export default commentMentionStyles;
