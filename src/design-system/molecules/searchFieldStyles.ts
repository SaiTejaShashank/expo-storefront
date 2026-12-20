import { makeStyles } from '../theme';

export const useSearchFieldStyles = makeStyles((theme) => ({
  field: {
    minHeight: theme.sizes.searchBar,
    borderRadius: theme.radii.sm,
    borderWidth: theme.sizes.hairline,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
}));
