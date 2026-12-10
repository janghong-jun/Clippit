import {
  PageHeader,
  type PageHeaderProps,
  type PageHeaderVariant,
} from '@/components/PageHeader/PageHeader';

type ScreenHeaderProps = Omit<PageHeaderProps, 'variant' | 'media' | 'footer'> & {
  /** @deprecated PageHeader `library` | `toolbar` 사용 권장 */
  variant?: 'page' | 'stack';
};

function mapVariant(variant: ScreenHeaderProps['variant']): PageHeaderVariant | undefined {
  if (variant === 'page') return 'library';
  if (variant === 'stack') return 'toolbar';
  return undefined;
}

export function ScreenHeader({ variant, ...rest }: ScreenHeaderProps) {
  return <PageHeader variant={mapVariant(variant)} {...rest} />;
}
