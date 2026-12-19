import { Dimensions } from 'react-native';

import { moderateScale } from './scale';

describe('moderateScale', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the original size on the guideline width', () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 375,
      height: 812,
      scale: 2,
      fontScale: 2,
    });

    expect(moderateScale(16)).toBe(16);
  });

  it('scales only part of the difference on a wider screen', () => {
    jest.spyOn(Dimensions, 'get').mockReturnValue({
      width: 750,
      height: 812,
      scale: 2,
      fontScale: 2,
    });

    expect(moderateScale(16, 0.5)).toBe(24);
  });
});
