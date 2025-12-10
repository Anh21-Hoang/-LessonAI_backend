import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Play, Pause, Volume2, VolumeX, Download, Settings, Users, Mic, RotateCcw } from "lucide-react";
import { LessonPlan } from "@shared/schema";

interface AvatarPreviewProps {
  script: string;
  lessonPlan: LessonPlan;
}

interface AvatarConfig {
  model: "teacher" | "scientist" | "engineer" | "artist";
  voice: "female" | "male";
  speed: number;
  volume: number;
}

const avatarModels = [
  {
    id: "teacher",
    name: "Cô giáo Alice",
    description: "Giáo viên thân thiện, chuyên về giáo dục tiểu học",
    color: "primary",
    suitableFor: ["6-11 tuổi", "Các môn cơ bản", "Hoạt động nhóm"]
  },
  {
    id: "scientist", 
    name: "Tiến sĩ Max",
    description: "Nhà khoa học nhiệt tình, chuyên về thí nghiệm",
    color: "secondary",
    suitableFor: ["9+ tuổi", "Science/Technology", "Thí nghiệm"]
  },
  {
    id: "engineer",
    name: "Kỹ sư Emma", 
    description: "Kỹ sư sáng tạo, chuyên về thiết kế và chế tạo",
    color: "accent",
    suitableFor: ["12+ tuổi", "Engineering/Math", "Dự án thực tế"]
  },
  {
    id: "artist",
    name: "Nghệ sĩ Leo",
    description: "Nghệ sĩ đa tài, kết hợp nghệ thuật và công nghệ", 
    color: "chart-3",
    suitableFor: ["Mọi độ tuổi", "Arts tích hợp", "Sáng tạo"]
  }
];

export default function AvatarPreview({ script, lessonPlan }: AvatarPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [config, setConfig] = useState<AvatarConfig>({
    model: "teacher",
    voice: "female", 
    speed: 1.0,
    volume: 0.8
  });
  const [showSettings, setShowSettings] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  // Parse script into segments for better control
  const scriptSegments = script?.split(/\[PAUSE\]|\[INTERACTION\]|\[SLIDE_CHANGE\]/).filter(Boolean) || [];

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    // TODO: Implement actual TTS playback
  };

  const resetPlayback = () => {
    setIsPlaying(false);
    setCurrentPosition(0);
  };

  const downloadScript = () => {
    if (!script) return;
    
    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `avatar-script-${lessonPlan.title}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const selectedModel = avatarModels.find(model => model.id === config.model);

  if (!script) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Chưa có script avatar</h3>
            <p className="text-muted-foreground">Script cho avatar 3D chưa được tạo hoặc đang trong quá trình xử lý.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Avatar Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Bot className="mr-2 h-5 w-5" />
              Cấu hình Avatar 3D
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
              data-testid="button-avatar-settings"
            >
              <Settings className="mr-2 h-4 w-4" />
              Cài đặt
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showSettings && (
            <div className="space-y-6 mb-6">
              {/* Avatar Model Selection */}
              <div className="space-y-3">
                <h4 className="font-medium">Chọn mô hình avatar:</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {avatarModels.map((model) => (
                    <Card
                      key={model.id}
                      className={`cursor-pointer transition-all ${
                        config.model === model.id
                          ? "border-2 border-primary bg-primary/5"
                          : "border border-input hover:border-primary"
                      }`}
                      onClick={() => setConfig({...config, model: model.id as any})}
                    >
                      <CardContent className="p-3 text-center">
                        <div className={`w-12 h-12 bg-${model.color}/10 rounded-full flex items-center justify-center mx-auto mb-2`}>
                          <Users className={`h-6 w-6 text-${model.color}`} />
                        </div>
                        <h5 className="font-medium text-sm">{model.name}</h5>
                        <p className="text-xs text-muted-foreground">{model.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Voice Settings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Giọng nói:</label>
                  <div className="flex space-x-2">
                    <Button
                      variant={config.voice === "female" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setConfig({...config, voice: "female"})}
                      data-testid="button-voice-female"
                    >
                      Nữ
                    </Button>
                    <Button
                      variant={config.voice === "male" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setConfig({...config, voice: "male"})}
                      data-testid="button-voice-male"
                    >
                      Nam
                    </Button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Tốc độ: {config.speed}x</label>
                  <Slider
                    value={[config.speed]}
                    onValueChange={([value]) => setConfig({...config, speed: value})}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    className="w-full"
                    data-testid="slider-speech-speed"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Âm lượng: {Math.round(config.volume * 100)}%</label>
                  <Slider
                    value={[config.volume]}
                    onValueChange={([value]) => setConfig({...config, volume: value})}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                    data-testid="slider-volume"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Selected Model Info */}
          {selectedModel && (
            <Card className="bg-muted">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-10 h-10 bg-${selectedModel.color}/10 rounded-full flex items-center justify-center`}>
                    <Users className={`h-5 w-5 text-${selectedModel.color}`} />
                  </div>
                  <div>
                    <h4 className="font-semibold">{selectedModel.name}</h4>
                    <p className="text-sm text-muted-foreground">{selectedModel.description}</p>
                  </div>
                </div>
                
                <div>
                  <span className="text-sm font-medium">Phù hợp với: </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedModel.suitableFor.map((item) => (
                      <Badge key={item} variant="secondary" className="text-xs">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Avatar Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 3D Avatar Display */}
        <Card>
          <CardHeader>
            <CardTitle>Avatar 3D Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-square bg-gradient-to-br from-primary via-secondary to-accent rounded-lg flex items-center justify-center relative overflow-hidden">
              {/* 3D Avatar Placeholder - In real implementation, this would be a Three.js canvas */}
              <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <Users className="h-16 w-16 text-white" />
              </div>
              
              {/* Avatar Status */}
              <div className="absolute top-4 right-4">
                <div className={`w-3 h-3 rounded-full ${isPlaying ? 'bg-green-400' : 'bg-gray-400'} animate-pulse`}></div>
              </div>
              
              {/* Speaking Indicator */}
              {isPlaying && (
                <div className="absolute bottom-4 left-4 flex items-center space-x-1">
                  <Mic className="h-4 w-4 text-white" />
                  <div className="flex space-x-1">
                    {[1, 2, 3].map((bar) => (
                      <div
                        key={bar}
                        className="w-1 bg-white rounded-full animate-pulse"
                        style={{ 
                          height: `${Math.random() * 16 + 8}px`,
                          animationDelay: `${bar * 0.1}s`
                        }}
                      ></div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Playback Controls */}
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-center space-x-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetPlayback}
                  disabled={!isPlaying && currentPosition === 0}
                  data-testid="button-reset-avatar"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                
                <Button
                  onClick={togglePlayback}
                  size="lg"
                  data-testid="button-play-avatar"
                >
                  {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                  {isPlaying ? "Dừng" : "Phát"}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfig({...config, volume: config.volume === 0 ? 0.8 : 0})}
                  data-testid="button-mute-avatar"
                >
                  {config.volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{Math.floor(currentPosition / 60)}:{(currentPosition % 60).toString().padStart(2, '0')}</span>
                  <span>{Math.floor(scriptSegments.length * 30 / 60)}:{((scriptSegments.length * 30) % 60).toString().padStart(2, '0')}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(currentPosition / (scriptSegments.length * 30)) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Download Script */}
            <div className="mt-4 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadScript}
                data-testid="button-download-script"
              >
                <Download className="mr-2 h-4 w-4" />
                Tải script
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Script Content */}
        <Card>
          <CardHeader>
            <CardTitle>Script nội dung</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-4">
                {scriptSegments.map((segment, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg transition-colors ${
                      currentPosition >= index * 30 && currentPosition < (index + 1) * 30
                        ? "bg-primary/10 border-l-4 border-l-primary"
                        : "bg-muted"
                    }`}
                    data-testid={`script-segment-${index}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="text-xs">
                        Phần {index + 1}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ~{Math.ceil(segment.length / 10)} giây
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed">{segment.trim()}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="mt-4 p-3 bg-accent/10 rounded-lg">
              <h5 className="font-medium text-sm mb-2 flex items-center">
                <Bot className="mr-1 h-4 w-4 text-accent" />
                Thông tin script
              </h5>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-muted-foreground">Tổng từ: </span>
                  <span className="font-medium">{script.split(' ').length}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Thời lượng ước tính: </span>
                  <span className="font-medium">{Math.ceil(script.split(' ').length / 150)} phút</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Số phần: </span>
                  <span className="font-medium">{scriptSegments.length}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Điểm tương tác: </span>
                  <span className="font-medium">{(script.match(/\[INTERACTION\]/g) || []).length}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Avatar Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tính năng giọng nói</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>Text-to-Speech tự nhiên</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>Điều chỉnh tốc độ nói</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>Ngắt giọng tự nhiên</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>Nhấn mạnh từ khóa</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tương tác với học sinh</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>Đặt câu hỏi gợi mở</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>Chờ phản hồi từ học sinh</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>Khuyến khích tham gia</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span>Phản hồi tích cực</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Animation & Effects</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                <span>Cử chỉ tay tự nhiên</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                <span>Biểu cảm khuôn mặt</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                <span>Di chuyển trong không gian</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                <span>Hiệu ứng visual hỗ trợ</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Integration Options */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle>Tích hợp và triển khai</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Xuất file cho các nền tảng:</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-export-unity">
                  📱 Unity (Mobile/VR)
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-export-web">
                  🌐 Web (Three.js)
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-export-video">
                  🎥 Video MP4
                </Button>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Tuỳ chỉnh nâng cao:</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-custom-avatar">
                  👤 Tạo avatar riêng
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-custom-voice">
                  🎵 Giọng nói tùy chỉnh
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-custom-background">
                  🎨 Background tùy chỉnh
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-accent/10 rounded-lg">
            <h5 className="font-medium text-sm mb-2">💡 Gợi ý sử dụng:</h5>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Sử dụng avatar để giới thiệu bài học và tạo hứng thú</li>
              <li>• Kết hợp với slides để tăng tính tương tác</li>
              <li>• Cho avatar dừng lại để học sinh thảo luận</li>
              <li>• Sử dụng trong lớp học trực tuyến hoặc học từ xa</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
