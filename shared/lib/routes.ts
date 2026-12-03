export const propertyPath = (id: string) => '/properties/' + encodeURIComponent(id);
export const rentalPath = (id: string) => '/rentals/' + encodeURIComponent(id);
export const loginPath = (next: string) => '/login?' + new URLSearchParams({ next });
