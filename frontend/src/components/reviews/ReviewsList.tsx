import { Card, CardContent } from '@/components/ui/card';
import RatingStars from './RatingStars';
import type { Review } from '../../backend';
import { useGetCallerUserProfile } from '../../hooks/useQueries';

interface ReviewsListProps {
  reviews: Review[];
}

export default function ReviewsList({ reviews }: ReviewsListProps) {
  const { data: userProfile } = useGetCallerUserProfile();

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No reviews yet. Be the first to review this product!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => {
        const isOwnReview = userProfile?.id.toString() === review.userId.toString();
        const reviewDate = new Date(Number(review.createdAt) / 1000000);

        return (
          <Card key={review.id.toString()}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <RatingStars rating={Number(review.rating)} />
                  <p className="text-sm text-muted-foreground mt-1">
                    {isOwnReview ? 'You' : 'Anonymous'} • {reviewDate.toLocaleDateString()}
                  </p>
                </div>
              </div>
              <p className="text-sm">{review.comment}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
