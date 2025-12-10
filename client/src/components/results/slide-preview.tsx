import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, ChevronRight, Play, Pause, Download, Share2, Edit, Presentation, FileText, Clock } from "lucide-react";

interface Slide {
  slideNumber: number;
  title: string;
  content: string[];
  visuals: string[];
  animations: string[];
  interactivity: string[];
  ageAppropriate: boolean;
}

interface SpeakerNote {
  slideNumber: number;
  notes: string;
  timing: number;
  transitions: string;
  interactionCues: string[];
}

interface SlidePreviewProps {
  slides: Slide[];
  speakerNotes: SpeakerNote[];
}

export default function SlidePreview({ slides = [], speakerNotes = [] }: SlidePreviewProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPresenting, setIsPresenting] = useState(false);

  const currentSlideData = slides[currentSlide];
  const currentSpeakerNote = speakerNotes?.find(note => note.slideNumber === currentSlide + 1);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const togglePresentation = () => {
    setIsPresenting(!isPresenting);
  };

  if (!slides || slides.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <Presentation className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có slides</h3>
            <p className="text-muted-foreground">Slides đang được AI tạo hoặc chưa có dữ liệu.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Slide Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium" data-testid="slide-counter">
                Slide {currentSlide + 1} / {slides.length}
              </span>
              
              <div className="flex items-center space-x-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevSlide}
                  disabled={currentSlide === 0}
                  data-testid="button-prev-slide"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={nextSlide}
                  disabled={currentSlide === slides.length - 1}
                  data-testid="button-next-slide"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={togglePresentation}
                data-testid="button-toggle-presentation"
              >
                {isPresenting ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                {isPresenting ? "Dừng trình chiếu" : "Trình chiếu"}
              </Button>
              
              <Button variant="outline" size="sm" data-testid="button-download-slides">
                <Download className="mr-2 h-4 w-4" />
                Tải slides
              </Button>
              
              <Button variant="outline" size="sm" data-testid="button-share-slides">
                <Share2 className="mr-2 h-4 w-4" />
                Chia sẻ
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Slide View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Slide Content */}
        <div className="lg:col-span-2">
          <Card className={isPresenting ? "border-primary shadow-lg" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle data-testid="current-slide-title">
                  {currentSlideData?.title || "Đang tải..."}
                </CardTitle>
                <div className="flex space-x-1">
                  {currentSlideData?.ageAppropriate && (
                    <Badge variant="secondary" className="text-xs">
                      Phù hợp độ tuổi
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-xs">
                    Slide {currentSlide + 1}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Slide Preview */}
              <div className="slide-preview rounded-lg mb-4 p-8 text-white relative overflow-hidden">
                <div className="relative z-10">
                  <h2 className="text-2xl font-bold mb-6 text-center">
                    {currentSlideData?.title}
                  </h2>
                  
                  <div className="space-y-4">
                    {currentSlideData?.content?.map((item, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-white rounded-full mt-2 flex-shrink-0"></div>
                        <span className="text-lg">{item}</span>
                      </div>
                    )) || <div className="text-center text-white/70">Đang tải nội dung slide...</div>}
                  </div>
                </div>
                
                {/* Background pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary opacity-90"></div>
                <div className="absolute top-4 right-4 w-16 h-16 border-2 border-white/20 rounded-full"></div>
                <div className="absolute bottom-4 left-4 w-8 h-8 border border-white/20 rounded"></div>
              </div>

              {/* Slide Metadata */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h5 className="font-medium mb-1">Hình ảnh đề xuất:</h5>
                  <div className="space-y-1">
                    {currentSlideData?.visuals?.map((visual, index) => (
                      <Badge key={index} variant="outline" className="text-xs mr-1">
                        {visual}
                      </Badge>
                    )) || <span className="text-muted-foreground text-xs">Không có</span>}
                  </div>
                </div>
                
                <div>
                  <h5 className="font-medium mb-1">Hiệu ứng:</h5>
                  <div className="space-y-1">
                    {currentSlideData?.animations?.map((animation, index) => (
                      <Badge key={index} variant="outline" className="text-xs mr-1">
                        {animation}
                      </Badge>
                    )) || <span className="text-muted-foreground text-xs">Không có</span>}
                  </div>
                </div>
                
                <div>
                  <h5 className="font-medium mb-1">Tương tác:</h5>
                  <div className="space-y-1">
                    {currentSlideData?.interactivity?.map((interaction, index) => (
                      <Badge key={index} variant="outline" className="text-xs mr-1">
                        {interaction}
                      </Badge>
                    )) || <span className="text-muted-foreground text-xs">Không có</span>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Slide Navigation & Speaker Notes */}
        <div className="space-y-6">
          {/* Slide Thumbnails */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Danh sách slides</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-60">
                <div className="space-y-2">
                  {slides.map((slide, index) => (
                    <div
                      key={index}
                      className={`p-2 rounded border cursor-pointer transition-colors ${
                        currentSlide === index 
                          ? "bg-primary text-primary-foreground border-primary" 
                          : "hover:bg-muted border-input"
                      }`}
                      onClick={() => setCurrentSlide(index)}
                      data-testid={`slide-thumbnail-${index}`}
                    >
                      <div className="text-xs font-medium mb-1">
                        Slide {index + 1}
                      </div>
                      <div className="text-xs opacity-80 truncate">
                        {slide.title}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Speaker Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <FileText className="mr-2 h-4 w-4" />
                Ghi chú diễn giả
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentSpeakerNote ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{currentSpeakerNote.timing} phút</span>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-sm mb-2">Hướng dẫn:</h5>
                    <p className="text-sm text-muted-foreground" data-testid="speaker-notes">
                      {currentSpeakerNote.notes}
                    </p>
                  </div>
                  
                  {currentSpeakerNote.interactionCues?.length > 0 && (
                    <div>
                      <h5 className="font-medium text-sm mb-2">Tương tác:</h5>
                      <div className="space-y-1">
                        {currentSpeakerNote.interactionCues.map((cue, index) => (
                          <div key={index} className="text-xs bg-accent/10 rounded px-2 py-1">
                            {cue}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {currentSpeakerNote.transitions && (
                    <div>
                      <h5 className="font-medium text-sm mb-1">Chuyển tiếp:</h5>
                      <p className="text-xs text-muted-foreground">
                        {currentSpeakerNote.transitions}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Không có ghi chú cho slide này
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Slide Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Tổng quan presentation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{slides.length}</div>
              <div className="text-sm text-muted-foreground">Tổng slides</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-secondary">
                {speakerNotes?.reduce((total, note) => total + (note.timing || 0), 0) || 0}
              </div>
              <div className="text-sm text-muted-foreground">Phút trình bày</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-accent">
                {slides.filter(slide => slide.interactivity?.length > 0).length}
              </div>
              <div className="text-sm text-muted-foreground">Slides tương tác</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-chart-3">
                {slides.filter(slide => slide.ageAppropriate).length}
              </div>
              <div className="text-sm text-muted-foreground">Phù hợp độ tuổi</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
