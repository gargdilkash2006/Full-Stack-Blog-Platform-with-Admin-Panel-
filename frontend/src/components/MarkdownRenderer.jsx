import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import DOMPurify from 'dompurify';

/**
 * Safely renders markdown content.
 * Follows modern web guidance and security best practices:
 * User-generated content is sanitized to prevent stored XSS attacks.
 */
export default function MarkdownRenderer({ content, className = '' }) {
  // Pre-sanitize content using DOMPurify before parsing to eliminate injected scripts
  const sanitizedContent = useMemo(() => {
    if (!content) return '';
    
    // Configure DOMPurify to strip dangerous elements & event attributes
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'p', 'b', 'i', 'strong', 'em', 'strike', 'code', 'pre',
        'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'hr', 'table',
        'thead', 'tbody', 'tr', 'th', 'td', 'br', 'span'
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'rel'],
      ALLOW_DATA_ATTR: false,
      ALLOW_ARIA_ATTR: false
    });
  }, [content]);

  return (
    <div className={`article-markdown prose prose-stone max-w-none ${className}`}>
      <ReactMarkdown
        components={{
          // Custom heading renderer to attach IDs for Table of Contents navigation
          h2: ({ node, ...props }) => {
            const text = props.children ? String(props.children) : '';
            const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            return <h2 id={id} className="scroll-mt-24" {...props} />;
          },
          h3: ({ node, ...props }) => {
            const text = props.children ? String(props.children) : '';
            const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            return <h3 id={id} className="scroll-mt-24" {...props} />;
          },
          a: ({ node, ...props }) => (
            <a target="_blank" rel="noopener noreferrer" className="hover:text-amber-800" {...props} />
          ),
          code: ({ node, inline, className, children, ...props }) => {
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          }
        }}
      >
        {sanitizedContent}
      </ReactMarkdown>
    </div>
  );
}
