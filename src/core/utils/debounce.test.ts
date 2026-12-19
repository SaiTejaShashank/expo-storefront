import { debounce } from './debounce';

describe('debounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('waits until the quiet period before calling the function', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);

    debounced('a');
    debounced('ab');
    jest.advanceTimersByTime(299);
    expect(fn).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('ab');
  });

  it('cancels a pending call', () => {
    const fn = jest.fn();
    const debounced = debounce(fn, 300);

    debounced('gone');
    debounced.cancel();
    jest.advanceTimersByTime(300);

    expect(fn).not.toHaveBeenCalled();
  });
});
